// PURPOSE: new flight view (?shot=1): the foes in the street always form ONE of six formations that differ in shape, height, way in and way of attack; one of them is marked as the first target; nobody covers another; every stage and the escorts of bosses
// FLAG: forms (?forms=0 = the two rows of alive.js; without ?shot=1 or with ?dist=0 nothing here runs)
// TEST: qa/forms-test.js, ../orch/play-judge.cjs
/* ---------- forms.js. Rides on alive.js (guns, rams, lead) and replaces its mover. waves.js / slice.js / dir.js still decide WHO comes and WHEN.
   - A foe waits out of sight (al.ph 'wait') until a place of the formation is free and nobody flies in on the same track; at most CAP are in the street.
   - The formation changes when a new group starts and at most two of the old one are left; those take a place in the new one.
   - The target (tgt) fires more often, the others less: who kills it first gets a pause. It is the one the picture marks (film/avenue-game.js).
   - Places are pixels of the game's field: x = depth (.13 m), y = across (.048 m). Room is measured in the picture (over, plan, apart). ---------- */
if(AL.FAR){
// Nobody comes from behind (owner, 29 Dec 05:01: foes behind and beside his ship, "so close I can not shoot them"). PASS stays off; ?pass=1 to look at it.
const FRM=window.FRM={WAY:1.5,TW:5.4,TF:2.8,REACH:795,PASS:/[?&]pass=1/.test(location.search)?8:1e9,is:!/[?&]forms=0/.test(location.search),CAP:4,WIDE:innerWidth>=innerHeight,k:0,n:0,t0:0,flip:1,tgt:null,tt:0,grp:null,list:[],log:[],
  /* name, hi = way in (metres up per metre still to go: over the roofs +, out of the traffic -), at(i, t) = place i after t seconds, atk = who attacks how */
  /* at(i, t, f, w): w = a wide screen; its camera sees the field flatter, so the places stand further apart to the side and there are four, not five */
  F:[{n:'wedge',hi:.15,at:(i,t,f,w)=>{const p=(w?[[581,339],[519,52],[540,488],[775,165]]:[[500,269],[500,56],[500,484],[775,424]])[i];return[p[0],p[1]+18*Math.sin(t*.9)];},atk:'lead'},
     {n:'wall',hi:1.15,at:(i,t,f,w)=>{const p=(w?[[754,330],[775,166],[714,488],[500,52]]:[[775,287],[775,88],[756,484],[500,56]])[i];return[p[0]+(w?5:9)*Math.sin(t*1.3+i),p[1]];},atk:'sweep'},
     {n:'wheel',hi:-1,tall:1,max:3,at:(i,t)=>{const a=t*.45+i*2.0944+Math.PI;return[640+140*Math.cos(a),270+215*Math.sin(a)];},atk:'turn'},
     {n:'pincer',hi:.8,at:(i,t,f,w)=>{const q=.5-.5*Math.cos(t*.8),p=(w?[[500,48],[500,492],[743,180],[745,359]]:[[500,56],[500,484],[775,140],[775,399]])[i];return[p[0]+(i<2?12*q:0),p[1]+(i>(w?1:3)?0:(i%2?-1:1)*22*q)];},atk:'cross'},
     {n:'wave',hi:-1.15,at:(i,t,f,w)=>i<3?[(w?[550,500,509]:[503,500,552])[i]+15*Math.sin(t*1.35+[0,2.1,4.2][i]),(w?[330,48,492]:[267,56,484])[i]]:w?[745,155]:[775,111],atk:'ram'},
     {n:'snake',hi:-.6,tall:1,max:2,at:(i,t)=>[490+i*250,270+205*Math.sin(t*.95-i*.6)],atk:'ripple'},
     {n:'stair',hi:.55,max:3,at:(i,t,f,w)=>{const p=(w?[[500,488],[695,362],[765,203],[742,52]]:[[500,484],[715,290],[775,70]])[i],s=(w?14:6)*Math.sin(t*.8);return[p[0],270+f*(p[1]-270+s)];},atk:'ripple'}],
  /* with a boss in the street its escort flies before it, at the sides */
  BOSS:[[470,52],[470,488]],
  BIG:[[740,270],[740,110],[740,430]],
  /* a boss fights from three places, one for each third of its hull: over the roofs' edge, in the middle, low over the cars, each a little to another side; which comes first differs from boss to boss. [aside, metres up, sway] */
  BERTH:[[-10,6.5,12],[14,.3,28],[42,-4.5,12]],   /* its wings are 27 m wide in a street of 34: it swayed into the walls */
  berth(e,dt){const o=[[1,0,2],[0,2,1],[2,1,0]][(ST.n+(e.mini?1:0))%3],b=this.BERTH[o[Math.min(2,Math.floor(3*(1-Math.max(0,e.hp)/e.max)))]],q=e.berth||(e.berth=[0,0,0]),k=1-Math.exp(-dt*.9);for(let i=0;i<3;i++)q[i]+=(b[i]-q[i])*k;e.fly=s=>[e.x,H/2-20+q[0]+(b[0]-q[0])*(1-Math.exp(-s*.9))+Math.sin((e.t+s)*.7)*q[2]];e.y=e.fly(0)[1];},
  boss(){return G.boss&&!G.boss.dead?G.boss:null;},
  guest(){return this.boss()||CARC();},
  on(){return this.is&&AL.FAR&&RET.alive&&!G.lab&&!G.tut;},
  /* stages 7 and up, challenges, endless, escorts: a flying foe of the director is taken over, everything on rails or on the ground is left alone; so are the targets of a boss (wpt: nodes, medic, lock, cores): they waited at x 1660 and no shield could be shot open */
  free(e){return!e.al&&!e.ev&&!e.wpt&&!e.wv&&!e.carC&&!e.carP&&!e.sub&&!e.dead&&e.hp>0&&!/^(boss|gate)$/.test(e.type);},
  big(e){return(e.r||14)>=26;},
  live(e){return!e.dead&&e.hp>0&&!!e.al;},
  gone(e){return/^(out|limp)$/.test(e.al.ph);},
  /* without a wing it can not stay: below this share of its hull the wing comes off (film/avenue-parts.js draws it), it stops firing, slips to that side, sinks and falls after FALL s. It counts as shot down and is worth the same */
  FALL:1.6,lame(e){return!e.ev&&!e.gnd&&!/^(g|mine)/.test(e.type)&&e.hp<e.max*(this.big(e)?.34:e.type==="turret"?.36:.22);},
  slip(a,t,dt){const f=1-Math.exp(-dt*2.5);a.ux+=(-40-a.ux)*f;a.uy+=(a.od*150-a.uy)*f;},sag:t=>-3.6*t*t,rise:t=>15*Math.max(0,t-.5)**2,
  /* it breaks off: half a second it only leans (the pose looks ahead), then it pulls up over the roofs to the free side. In this narrow street a turn round on the spot stood still, broadside, in the way of those that come */
  peel(a,t,dt,y){if(y<120&&a.uy<0||y>420&&a.uy>0)a.uy*=Math.exp(-dt*6);const f=(1-Math.exp(-dt*3))*clamp((t-.5)/.4,0,1);a.ux+=((a.nr?-20:-170)-a.ux)*f;a.uy+=(a.od*150-a.uy)*f;},
  /* after an attack run: up and away, and later in again from the front */
  leave(e,t){const a=e.al;a.ph='out';a.t=t;a.ret=1;a.od=0;a.fs=0;e.arm=false;},
  /* both ways, s seconds ahead */
  ahead(e,s,f){const a=e.al,o={ux:a.ux||0,uy:a.uy||0,nr:a.nr,od:a.od||(e.y<270?1:-1)},n=Math.ceil(s/.04),h=s/(n||1);let x=e.x,y=e.y;for(let i=0;i<n;i++){f(o,a.t+i*h,h,y);x+=o.ux*h;y=clamp(y+o.uy*h,45,495);}return[x,y];},
    PUSH:.25,place(i,t){const p=this.spot(i,t);if(i<6&&!this.F[this.k].tall&&EVS.k!=='low')p[1]=270+(p[1]-270)*.72+82*Math.sin(t*1.3-i*.35);   /* the group weaves from side to side, one a quarter of a second after the other: they stood in the air like lamps */return i<6&&!this.guest()&&!this.F[this.k].tall&&p[0]<640?[p[0]+(640-p[0])*this.PUSH,p[1]]:p;},   // the larger hulls stand further off in front: 47 m and more
  spot(i,t){if(i>5){const b=this.BIG[i-6];return[b[0]+22*Math.sin(t*.8),b[1]+(i===6?95:45)*Math.sin(t*1.1+i)];}/* a heavy one weaves slowly: it hung there like a lamp */if(EVS.k==='low'&&!this.guest())return EVS.snake(i,EVS.age());return this.guest()?this.BOSS[i]:this.F[this.k].at(i,t,this.flip,this.WIDE);},
  get fin(){return EVS.k==='low'?3.5:WV.on()?AL.FIN:3.3;},   // stages 7 and up send more foes than the street holds: they fly in faster (first sight to place 3 s at least)
  slots(){return this.guest()?2:this.WIDE?4:this.F[this.k].max||4;},
  start(e){const v=e.wv||(e.wv={sx:700,sy:e.y,mv:'hold',ph:GR()*6.28,st:'in',t:0,wi:-1,dash:0,fr:1});e.fp=null;e.aimL=0;e.arm=false;
    e.al={ph:'wait',t:0,w0:G.t,cd:.5+GR()*.9,fs:0,ft:0,fn:0,cc:1+GR()*1.6,s:-1,ox:0,oy:0,dgc:0,dg:0,life:0,q:e.bq||null,hi:0};e.x=W+700;
    if(!this.big(e)&&!e.ldr&&!e.bty){e.hp=Math.ceil(e.hp*(v.fr?this.TF:SL.on()?this.TW:3));e.max=e.hp;if(e.hq!=null)e.hq=e.hp;}   // under fire on its long way in
    if(this.big(e))e.hy=60;else e.hy=this.WIDE?30:35;},   // the shots of mine that touch the drawn wings count (b.js): half length of the bar along the span
  /* the group before an act prepares the thumb for it: snake = follow from side to side (chase), wheel = wait until one comes into my line (mirror, lights out), pincer = left, right (transport), stair = one height after the other (tunnel), wall = choose one of the lanes (cargo) */
  PREP:{run:'snake',mir:'wheel',dark:'wheel',guard:'pincer',hall:'stair',pick:'wall'},
  prep(big){if(!EVS.ON||EVS.k||EVS.next>1e8||EVS.next-G.t>9||this.guest())return-1;const n=this.PREP[EVS.ONLY||EVS.act(EVS.n)],k=this.F.findIndex(f=>f.n===n);return k<0||this.WIDE&&this.F[k].tall||big&&!/pincer/.test(n)?-1:k;},
  next(){const a=this.k;this.n++;const big=G.en.some(e=>e.al&&!e.dead&&this.big(e));let st=this.n%3===2?2:1;const pr=this.prep(big);if(pr>=0)this.k=pr;else do{this.k=(this.k+st)%this.F.length;st=1;}while(this.k===a||this.WIDE&&this.F[this.k].tall||big&&/wheel|wall|stair|snake/.test(this.F[this.k].n));   // a large one stands in the middle of the back: only the shapes that leave it room
    this.flip=-this.flip;this.t0=G.t;this.log.push([+G.t.toFixed(1),this.F[this.k].n]);},
  /* THE PICTURE: where a place of the field is seen (AVENUE.pic: sideways, up, 1/metres) and how large a hull is there; two hulls touch when over() < 1 */
  size(e){const r=e.r||14,b=r>=26,k=this.WIDE?.86:1;return e.type==='boss'?[14,13]:e.carC?[9.7,8.7]:b?[8,8.4]:e.type==='swarm'?[3.8,3.6]:this.WIDE?[4.5,e.type==='turret'?3.2:4]:[6.1,e.type==='turret'?4.2:5.2];},
  over(a,sa,b,sb){return Math.hypot((a[0]-b[0])/((sa[0]*a[2]+sb[0]*b[2])*.9),(a[1]-b[1])/((sa[1]*a[2]+sb[1]*b[2])*.96));},
  /* where a foe will be in s seconds */
  ease(u){return 1-Math.pow(1-u,1.8);},   // it comes fast out of the haze and brakes all the way: it used to stop dead from 21 m/s
  /* nobody comes in on a straight line: an S across the street that leaves room to the walls; beside a wall one bow to the middle and back. Its shape is chosen once (a.bq = where it wanted to go at the start), else a new formation threw it to the other side */
  bow(a,u,q){const F=[1,.7,.8,.9][a.o||0];u=Math.pow(u,[1,1.4,1.7,1.2][a.o||0]);/* one after the other leans a quarter of a second later, and less: two that came together moved like one object */const y=a.y0+(q[1]-a.y0)*u,t=a.bq===undefined?q[1]:a.bq,m=a.y0-270,n=t-270;if(m*n>0&&Math.min(Math.abs(m),Math.abs(n))>120)return y-Math.sign(m)*110*(a.o%2?.1:F)*Math.sin(Math.PI*u)**2;
    const c=Math.max(Math.abs(m),Math.abs(n))<60?((a.o||0)%2?-1:1)/* never by its place: that can change on the way, and it jumped 7.6 m */:Math.abs(n)>=Math.abs(m)?Math.sign(n):-Math.sign(m),d=a.o%2?-c:c/* every second one swings the other way */,r=(v,k)=>k>0?470-v:v-70,A=clamp(Math.min(r(a.y0+(t-a.y0)*.25,d),r(a.y0+(t-a.y0)*.75,-d)),0,110);return y+d*A*F*Math.sin(Math.PI*2*u)*(1-u*.4);},
  way(a,s){const T=a.t+s,q=this.place(a.s,G.t-this.t0+s);if(T>=a.dur)return[q[0],q[1],a.hi];const k=this.ease(T/a.dur);return[a.x0+(q[0]-a.x0)*k,this.bow(a,k,q),a.hi];},
  soon(o,s){const a=o.al;if(!a)return[o.x-(o.gnd?80*s:0),o.y,0];if(a.ph==='in'&&a.s>=0)return this.way(a,s);if(a.s<0||s<.6||a.ph==='out')return[o.x+(a.ph==='out'?260*s:0),o.y,o.wv.hi||0];const q=this.place(a.s,G.t-this.t0+s);return[q[0],q[1],0];},
  /* the flight itself. curve: a bow from p (speed v) to q (speed w) in d seconds, pixels and pixels a second. fly: where e will be in s seconds, for its pose (film/avenue-game.js); changes nothing */
  curve(c,t){const u=clamp(t/c.d,0,1),u2=u*u,u3=u2*u;return[0,1].map(i=>(2*u3-3*u2+1)*c.p[i]+(u3-2*u2+u)*c.d*c.v[i]+(3*u2-2*u3)*c.q[i]+(u3-u2)*c.d*c.w[i]);},
  fly(e,s){const a=e.al;if(!a||a.X===undefined||a.ph==='wait')return null;const t=a.t+s,L=(vx,vy)=>[e.x+vx*s,e.y+vy*s];
    if(a.ph==='in'&&a.G){const k=this.ease(Math.min(1,t/a.dur)),G=a.G.map((g,i)=>g+a.gv[i]*s+a.ga[i]*s*s/2);return[a.x0+(G[0]-a.x0)*k+a.ox*Math.pow(.25,s),this.bow(a,k,G)+a.oy*Math.pow(.25,s)+EVS.drift(a.wy,a.wa,2.5,s)];}
    if(a.c&&a.ph==='sweep'){const c=a.c,o=Math.max(0,t-c.d),q=this.curve(c,t);return[q[0]+c.w[0]*o,q[1]+c.w[1]*o];}
    if(a.ph==='charge')return L(a.vx,a.vy);if(a.ph==='out')return[...this.ahead(e,s,this.peel),this.rise(a.t+s)];if(a.ph==='limp')return[...this.ahead(e,s,this.slip),this.sag(a.t+s)];if(a.ph==='on')return L((a.ux||0)+(a.wx||0),(a.uy||0)+(a.dg||0)-a.oy*(1-Math.pow(.25,s))/(s||1)+EVS.drift(a.wy,a.wa,2.5,s)/(s||1));return[e.x,e.y];},
  /* its place, followed softly: a new formation gave another place in the middle of the way and the foe jumped there */
  goal(a,q,dt){if(!a.G){a.G=[q[0],q[1]];a.gv=[0,0];a.ga=[0,0];}else for(let i=0;i<2;i++){a.ga[i]=clamp(4*(q[i]-a.G[i])-4*a.gv[i],-260,260);a.gv[i]+=a.ga[i]*dt;a.G[i]+=a.gv[i]*dt;}return a.G;},
  /* the best free place and the best way in for e: 0 = never over another on the whole way */
  plan(e,L,O){const b=this.big(e),n=this.slots(),bs=this.guest(),ord=b?[6,7,8]:[0,1,2,3,4],se=this.size(e),F=bs?.8:this.F[this.k].hi,T=[.1,.7,1.3,1.9,2.5,3.1,3.7,4.3,5.6,7.2],U=T.map(s=>O.map(o=>{const q=this.soon(o,s);return AVENUE.pic(q[0],q[1],q[2]);})),so=O.map(o=>this.size(o));let best=null;
    for(const i of ord){if(i<6&&i>=n||L.some(o=>o.al.s===i))continue;const q=this.place(i,G.t-this.t0+this.fin);
      for(const hi of[F,.35,1.3])for(const y of[q[1],270+(q[1]-270)*.45,540-q[1],270]){const a={s:i,t:0,dur:this.fin,x0:W+270,y0:clamp(y,70,470),hi,o:(this.odd||0)%4,bq:q[1]};let c=(hi===F?0:.25)+(G.t-(this.last2||-9)<1.6&&Math.sign(q[1]-y)===this.dir?.4:0)/* two in a row come from two sides */+Math.abs(y-q[1])*.0006+ord.indexOf(i)*.06;
        for(let k=0;k<T.length&&(!best||c<best.c);k++){const w=this.way(a,T[k]),p=AVENUE.pic(w[0],w[1],w[2]);for(let m=0;m<O.length;m++){const l=this.over(p,se,U[k][m],so[m]);if(l<1)c+=(1-l)*3+.6;}}
        if(!best||c<best.c)best={c,a};}}
    return best;},
  /* who comes next */
  gate(L,Q){if(!Q.length||EVS.shut)return;const bs=this.guest();let cap=bs?1:this.CAP;for(const o of L)if(this.big(o))cap--;if(bs&&bs.x>W-60)return;
    if(L.length>=cap||G.t-(this.last||-9)<.3)return;const e=Q[0],a=e.al,g=a.q||0;this.last=G.t;
    if(!bs&&(this.grp===null||(g?g!==this.grp:G.t-this.gt>3.2))&&L.length<=2&&G.t-this.t0>(e.wv.fr?3.5:5)){this.grp=g||G.t;this.next();const J=L.slice().sort((x,y)=>x.x-y.x);J.forEach(o=>o.al.s=-1);J.forEach(o=>this.seat(o,L));}
    /* every PASS s one comes from BEHIND: it overtakes me low and close, on the side where I am not, turns round and takes its place */
    if(!bs&&!this.big(e)&&!e.gnd&&e.type!=='mine'&&L.length&&G.t-this.bh>this.PASS){const t=G.t-this.t0,i=[...Array(this.slots()).keys()].find(i=>!L.some(o=>o.al.s===i));if(i!==undefined){this.bh=G.t;this.gt=G.t;Q.shift();const x=Math.max(-10,P.x-165),y=P.y<270?450:90;Object.assign(a,{ph:'pass',s:i,t:0,dur:3.2,x0:x,y0:y,X:x,Y:y,px:x,py:y,hi:0});e.wv.st='in';e.wv.hi=0;L.push(e);return;}}
    const O=G.en.filter(o=>o!==e&&!o.dead&&o.hp>0&&o.type!=='gate'&&(!o.al||o.al.ph!=='wait')),b=this.plan(e,L,O);if(!b||b.c>.55&&(bs||G.t-a.w0<(a.w1=a.w1||0)+(this.big(e)||L.some(o=>this.big(o))?99:e.wv.fr?2.2:3.5)))return;   // nobody slides in behind a large one, and a large one waits for a free way
    this.gt=G.t;Q.shift();Object.assign(a,b.a,{ph:'in',px:b.a.x0,py:b.a.y0,X:b.a.x0,Y:b.a.y0,G:null,ux:0,uy:0,wx:0,wy:0});this.odd=(this.odd||0)+1;this.last2=G.t;this.dir=Math.sign(b.a.bq-b.a.y0);e.wv.st='in';e.wv.hi=a.hi;for(const o of Q)o.al.w1=G.t-o.al.w0;L.push(e);},
  /* a new formation: whoever is left takes the nearest place of it */
  seat(e,L){let b=-1,v=1e9;if(this.big(e)){e.al.s=6+[0,1,2].find(i=>!L.some(o=>o!==e&&o.al.s===6+i));return;}const t=G.t-this.t0+1;for(let i=0;i<this.slots();i++){if(L.some(o=>o!==e&&o.al.s===i))continue;const p=this.place(i,t),o=e.al.ph==='in'&&e.al.G||[e.x,e.y],c=Math.hypot(p[0]-o[0],(p[1]-o[1])*1.5);if(c<v){v=c;b=i;}}e.al.s=b;},
  /* the first target: whoever is on its way to me, otherwise the way of the formation */
  mark(L){if(EVS.shut){const c=EVS.k==='mir'?EVS.mir&&EVS.mir.open?EVS.mir:null:EVS.k==='pick'?EVS.took?null:EVS.box.find(e=>!e.dead&&e.x<640&&EVS.line(e))||null:null;if(this.tgt!==c){this.tgt=c;this.tt=G.t;}return;}   // cargo: the frame shows which one my line opens; chase: the rings lead
    if(EVS.k==='dark'&&EVS.age()>.5){const h=L.find(e=>e.arm&&e.al.ph!=='out')||null;if(h!==this.tgt){this.tgt=h;this.tt=G.t;}return;}   // in the dark only the one that lights up
    const A=L.filter(e=>e.al.ph!=='out'&&e.x<W-130&&e.x>P.x+(e.al.ph==="pass"?20:70)),hot=A.find(e=>/tell|charge|sweep|pass/.test(e.al.ph));let c=this.tgt;if(c&&!A.includes(c)&&!(c.carP||c.carC))c=null;if(c&&(c.carP||c.carC)&&(A.length||c.dead||c.hp<=0))c=null;
    if(hot){if(c!==hot){this.tgt=hot;this.tt=G.t;}return;}
    const F=this.F[this.k].atk,hold=F==='turn'?2.6:F==='cross'?2.4:F==='ripple'?1.6:99;if(c&&G.t-this.tt<Math.min(hold,1.2))return;if(c&&hold>9&&!A.some(e=>e!==c&&e.x<c.x-130))return;
    const C=CARC()&&S1F.CAR.c;if(C&&C.x<W-60&&!A.length){this.tgt=C.open?C:C.pl.includes(this.tgt)&&S1F.CAR.alive(this.tgt)?this.tgt:C.pl.find(e=>S1F.CAR.alive(e))||null;return;}   // the carrier alone: its guns one by one, then the core
    let b=null,v=1e9;for(const e of A){let q=e.x+(e.al.ph==='in'?150:0)-(e.ldr?220:0)+Math.abs(e.y-P.y)*.25-(e.arm||e.al.fs>0?170:0);if(e===c&&hold<9)q+=400;if(q<v){v=q;b=e;}}
    if(b!==this.tgt){this.tgt=b;this.tt=G.t;}else if(b)this.tt=G.t;},
  /* from stage 6 on the waves load 1.3 times as fast: the events take a third of the time. More does not make the robot of story-sim be hit more (tried 1.45 and 2.3): it is hit by the laser walls of counter.js */
  gun(e,k,dt){const a=e.al;if(!AL.K[e.type])return;   // the kinds of later stages keep their own guns
    AL.gun(e,a,k,dt*(ST.n>=6&&EVS.ON?1.3:1)*(EVS.k==='dark'?1.5:e===this.tgt?2.8:e.wv.fr?1:1.1));},
  tick(dt){if(!running||G.dead||ST.over||!dt)return;
    const p=AL.pv;if(p.t){p.vx+=((P.x-p.x)/dt-p.vx)*Math.min(1,dt*6);p.vy+=((P.y-p.y)/dt-p.vy)*Math.min(1,dt*6);}p.x=P.x;p.y=P.y;p.t=1;
    for(const e of G.en){if(e.al)continue;if(e.wv||this.free(e))this.start(e);}
    const A=G.en.filter(e=>this.live(e)),L=[],Q=[];for(const e of A){if(!this.gone(e)&&(e.wv.st==='out'||e.sl&&e.sl.out)){if(e.al.ph==='wait'){e.dead=1;continue;}e.al.ph='out';e.al.t=0;e.arm=false;e.al.hi=2;}
      if(e.al.ph==='wait')Q.push(e);else if(!this.gone(e))L.push(e);}
    Q.sort((x,y)=>x.al.w0-y.al.w0);while(Q.length>7&&Q[Q.length-1].wv.fr){const e=Q.pop();e.dead=1;}
    for(const e of Q){e.x=W+700;e.y=e.by=270;e.bf=99;e.t=0;}
    if(this.guest())for(const e of L)if((e.al.s>1||e.al.s<0||e.al.ph==='in'&&e.x>620)&&/^(in|on)$/.test(e.al.ph)){this.seat(e,L);if(e.al.s<0||e.al.s>1||this.big(e)||e.x>720){e.wv.st='out';e.al.ph='out';e.al.t=0;e.arm=false;e.al.hi=2.4;}}   // a carrier or a boss comes: two may stay in front at the sides, the others make room
    EVS.tick(dt,L);this.gate(L,Q);this.mark(L);const t=G.t-this.t0,F=this.F[this.k],bs=this.boss();let busy=0;if(bs&&!bs.far){bs.far=1;bs.x=Math.max(bs.x,W+430);}/* a boss starts further down the street: it came through those that make room for it */for(const e of L)if(/tell|charge|sweep/.test(e.al.ph))busy++;
    for(const e of A){const a=e.al,k=AL.k(e);if(a.ph==='wait')continue;e.wv.hi=(e.wv.hi||0)+((a.hi||0)-(e.wv.hi||0))*Math.min(1,dt*1.5);if(a.X!==undefined){e.x=a.X;e.y=a.Y;}a.t+=dt;if(AL.K[e.type])e.bf=99;else if(a.ph==='in'||a.ph==='out')e.bf=Math.max(e.bf,3);e.t=Math.min(e.t,6);
      if(a.ph==='out'){e.arm=false;if(!a.od){[a.ux,a.uy]=a.v||[0,0];a.nr=e.x<430;a.od=Math.abs(a.uy)>40&&Math.abs(e.y-270)<130?Math.sign(a.uy):e.y<270?1:-1;}this.peel(a,a.t,dt,e.y);e.up=this.rise(a.t);e.x+=a.ux*dt;e.y=e.by=clamp(e.y+a.uy*dt,45,495);if(e.x>W+240||a.t>2.3){if(a.ret&&e.wv.st!=='out'){a.ph='wait';a.w0=G.t;a.s=-1;a.cc=2.5;a.X=a.Y=undefined;a.od=a.ret=e.up=0;}else e.dead=1;}continue;}
      if(a.ph!=='limp'&&this.lame(e)){a.ph='limp';a.t=0;a.s=-1;a.fs=0;{const n=L.filter(o=>o!==e&&!this.gone(o)).sort((p,q)=>Math.abs(p.y-e.y)-Math.abs(q.y-e.y))[0];a.od=n&&Math.abs(e.y-270)<120?(e.y<n.y?-1:1):e.y<270?1:-1;}/* away from the next one, never into a wall */[a.ux,a.uy]=a.v||[0,0];}
      if(a.ph==='limp'){e.arm=false;this.slip(a,a.t,dt);e.x+=a.ux*dt;e.y=e.by=clamp(e.y+a.uy*dt,45,495);e.up=this.sag(a.t);if(a.t>=this.FALL*(this.big(e)?1.4:1)){e.hp=0;e.dead=1;kill(e);}continue;}
      if(a.s<0||a.s<6&&a.s>=this.slots())this.seat(e,L);const q=a.s>=0?this.place(a.s,t):[a.px,a.py];
      if(a.ph==='in'){const u=Math.min(1,a.t/a.dur),s=this.ease(u),g=this.goal(a,q,dt);a.px=a.x0+(g[0]-a.x0)*s;a.py=this.bow(a,s,g);if(u>=1){this.stood=1;a.ph='on';a.t=0;e.wv.st='on';e.wv.t=0;if(G.t-(this.sw||-9)>2.5)a.cc=.15;}e.arm=false;}   /* it loads only when it stands in its place: 3 s from first sight to first danger */
      else if(a.ph==='on'){e.wv.st='on';/* it holds its place with slow movements, 9.5 m/s at most (.13 m a pixel in depth, .048 across), and never starts or stops dead */const vx=(q[0]-a.px)*2,vy=(q[1]-a.py)*2,l=Math.hypot(vx*.13,vy*.048),s=Math.min(1,(e.type==='gunship'?7:9.5)/(l||1)),f=1-Math.exp(-dt*5);a.ux=(a.ux||0)+(vx*s-(a.ux||0))*f;a.uy=(a.uy||0)+(vy*s-(a.uy||0))*f;a.px+=a.ux*dt;a.py+=a.uy*dt;
        if(a.dgc>0)a.dgc-=dt;else if(!this.big(e)&&e.type!=='turret')for(const b of G.pb)if(b.x<e.x&&b.x>e.x-230&&Math.abs(b.y-e.y)<(e.r||14)+12){a.dg=(b.y<e.y?1:-1)*45;a.dgc=1.1;break;}
        a.dg*=Math.pow(.05,dt);a.oy+=a.dg*dt;this.gun(e,k,dt);a.cc-=dt;if(e.wv.fr){a.life+=dt;if(a.life>16){e.wv.st='out';continue;}}
        const ram=/charger|drone|flank|swarm/.test(e.type),can=ram&&!busy&&!EVS.k&&!bs&&a.fs===0&&a.cc<=0&&e.x>P.x+80&&a.life>-1;
        if(can&&e.type!=='charger'&&(F.atk!=='ram'||GR()<.4)&&G.t-(this.sw||-9)>(F.atk==='sweep'?.7:1.3)){this.sw=G.t;a.ph='sweep';a.t=0;busy++;a.sx=e.x;a.sy=e.y;a.side=e.y<P.y?-1:1;a.nx=P.x+235;a.ny=clamp(P.y+a.side*105,50,H-50);a.n=0;this.cr=!this.cr;if(this.cr){const o=e.y<270?1:-1;a.nx=P.x+215;a.ny=270+o*205;a.side=o;}/* every second run crosses the whole street in front of me */
          const d=Math.sign(a.ny-a.sy)||a.side,r=d>0?490-a.ny:a.ny-50;a.c={p:[a.sx,a.sy],v:[a.ux||0,a.uy||0],q:[a.nx,a.ny],w:[-150,d*Math.min(200,Math.max(0,r)*1.3)],d:1.35};}   /* one bow down at me, then up over me (leave). It flew home backwards, then against its own bank */
        else if(can&&(e.type==='charger'||F.atk==='ram'||e.x-P.x<AL.CHR&&F.atk==='lead')){a.ph='tell';a.t=0;busy++;e.arm=false;}
        else if(a.cc<-3)a.cc=.6;}
      if(a.ph==='pass'){const u=Math.min(1,a.t/a.dur),r=this.place(a.s,t+a.dur-a.t),s=u*u*(3-2*u),v=Math.max(0,(u-.4)/.6);e.arm=false;e.x=a.x0+(r[0]-a.x0)*s;let y=a.y0+(r[1]-a.y0)*v*v*(3-2*v);if(e.x<P.x+110&&Math.abs(y-P.y)<125)y=P.y+(y<P.y?-125:125);a.Y0=a.Y0===undefined?y:a.Y0+clamp(y-a.Y0,-330*dt,330*dt);e.y=e.by=clamp(a.Y0,30,H-30);
        if(u>=1){a.ph='on';a.t=0;a.px=e.x;a.py=e.y;e.wv.st='on';}continue;}
      if(a.ph==='tell'){const g=AL.lead(.45);a.gx=g.x;a.gy=g.y;e.x+=45*dt;/* it draws back before it dives */if(a.t>=.7){a.ph='charge';a.t=0;const dx=a.gx-e.x,dy=a.gy-e.y,l=Math.hypot(dx,dy)||1,v=(e.type==='charger'?820:720)*.75;a.vx=dx/l*v;a.vy=dy/l*v;a.left=l+260;}e.by=e.y;continue;}
      if(a.ph==='charge'){if(Math.hypot(P.x-e.x,P.y-e.y)<(e.r||14)+16&&!(P.inv>0)){const h0=P.hp;hurt(2);if(P.hp<h0)AL.rams++;}
        const s=Math.hypot(a.vx,a.vy)*dt;e.x+=a.vx*dt;e.y=e.by=clamp(e.y+a.vy*dt,24,H-24);a.left-=s;if(e.x<Math.max(8,P.x-90)||a.left<=0||a.t>2.2){if(e.x>P.x+120)this.leave(e,.4);else{a.ph='wait';a.w0=G.t;a.s=-1;a.cc=2.5;a.X=a.Y=undefined;a.fs=0;e.arm=false;}}continue;}   // it missed: it is gone and comes again from the front, never back from behind me
      if(a.ph==='sweep'){const c=this.curve(a.c,a.t);e.x=c[0];e.y=e.by=c[1];e.arm=a.t>.55&&a.n<2;
        if(a.t>.95+a.n*.16&&a.n<2){a.n++;AL.fire(e,a.n);}if(a.t>=1.35)this.leave(e,.4);continue;}
      a.ox*=Math.pow(.25,dt);a.oy*=Math.pow(.25,dt);const x=a.px+a.ox,y=clamp(a.py+a.oy,40,H-40);e.x=x;e.y=e.by=y;}
    /* every shot is at least WAY s on its way to where I am when it is fired; one from so near that this cannot be is not fired */
    for(const b of G.eb){if(b.k1)continue;b.k1=1;if(b.src&&b.src.al&&(b.src.al.ph==='out'||b.src.hp<=0)){b.dead=1;continue;}/* who leaves or is gone does not fire; who falls may end the burst it had loaded: silent, it let random taps win */if(!(b.vx<0)||b.dead)continue;const l=b.x-P.x-60,s=l/-b.vx;if(l<130&&!(b.src&&b.src.type==='boss'))b.dead=1;else if(s<this.WAY&&l>0){const k=s/this.WAY;b.vx*=k;b.vy*=k;}}
    for(const b of G.eb)if(b.x<P.x-75&&b.vx<0)b.dead=1;   // what has passed me is over: it must not look like a danger any more
    if(!bs)for(const b of G.pb)if(b.x>this.REACH)b.dead=1;   // my shots reach 80 m: a group is not shot down in the haze before one has seen its shape
    this.apart(L,dt);for(const e of A)if(e.al.ph!=='wait'){const a=e.al;a.v=a.X===undefined?[0,0]:[clamp((e.x-a.X)/dt,-400,400),clamp((e.y-a.Y)/dt,-300,300)];a.X=e.x;a.Y=e.y;}},   // the place is kept here: waves.js and b.js also move their foes
  /* whoever still comes to lie over another in the picture gives way, softly; those on an attack keep their line */
  apart(L,dt){const N=G.en.filter(o=>!o.dead&&o.hp>0&&o.type!=='gate'&&(!o.al||!/^(wait|out)$/.test(o.al.ph))),V=N.map(o=>AVENUE.pic(o.x,o.y,o.wv&&o.wv.hi||0)),Z=N.map(o=>this.size(o)),free=o=>o.al&&/^(in|on)$/.test(o.al.ph);
    for(let i=0;i<N.length;i++)for(let j=0;j<i;j++){const a=N[i],b=N[j];if(!free(a)&&!free(b))continue;const l=this.over(V[i],Z[i],V[j],Z[j]);if(l>=1.12)continue;const f=(1.12-l)*520*dt,sy=(V[i][0]-V[j][0]||(i%2?.01:-.01))>0?1:-1,sx=(a.x-b.x||.1)>0?1:-1;
      for(const[o,k]of[[a,1],[b,-1]]){if(!free(o))continue;const g=free(a)&&free(b)?1:1.8;o.al.gy=(o.al.gy||0)+k*sy*f*g/dt;if(o.al.ph==='on')o.al.gx=(o.al.gx||0)+k*sx*f*.5/dt;}}
    /* the push becomes a speed that grows and fades (.4 s), 140 pixels a second at most: added at once, it knocked them about sideways */
    for(const o of N){const a=o.al;if(!a||!free(o))continue;const q=1-Math.exp(-dt*4);a.wx=(a.wx||0)+(clamp(a.gx||0,-60,60)-(a.wx||0))*q;a.gf=(a.gf||0)+((a.gy||0)-(a.gf||0))*(1-Math.exp(-dt*3));a.wa=(clamp(a.gf,-140,140)-(a.wy||0))*2.5;a.wy=(a.wy||0)+a.wa*dt;a.gx=a.gy=0;a.ox=clamp(a.ox+a.wx*dt,-60,60);a.oy=clamp(a.oy+a.wy*dt,-120,120);}}};
const CARC=()=>window.S1F&&S1F.CAR.c&&!S1F.CAR.c.dead;
{const t0=AL.tick;AL.tick=function(dt){if(!FRM.on())return t0.call(this,dt);return FRM.tick(dt);};}
/* stages 7 and up: at most CAP foes are in the street at once, where the old view sent up to 19; the goals that count kills and points shrink by the same share as the kills a minute do (measured with story-sim: 1.4 a second before, .85 now), so a stage lasts as long as before */
FRM.KG=EVS.ON?.45:.52;FRM.SG=EVS.ON?.45:.52;{const sl=ST.setLevel;ST.setLevel=function(n){const r=sl.apply(this,arguments);if(FRM.on()&&!WV.on()){if(this.kv)this.kv=Math.max(8,Math.round(this.kv*FRM.KG/5)*5);if(this.sv)this.sv=Math.round(this.sv*FRM.SG/5000)*5000;}return r;};}
{const g0=WV.goal;WV.goal=function(){const r=g0.apply(this,arguments);if(WV.on()&&!SL.on()&&FRM.is&&AL.FAR&&ST.def.goal.k==='kill')ST.kv=Math.max(8,Math.round(ST.kv*.9));return r;};}   // stages 4 to 6: tougher foes, fewer kills; here, because this function sets the number last
/* and as fewer foes fall, each leaves more: a second try at the weapon level and at the repair of kill() (b.js), so a stage pays as many as before */
NR.on('kill',o=>{const e=o&&o.e;if(!e||!e.wv||!e.wv.fr||G.boss)return;const put=t=>G.pk.push({t,x:e.x,y:e.y,vx:-20,vy:0,bob:0});if(WP.canGain()&&GX()<.035)put('up');else if(P.hp<P.max&&GX()<.012*healK())put('hp');});
if(window.RX&&RX.fire){const f0=RX.fire;RX.fire=function(e){if(FRM.on()&&e.al&&e.wv.fr)return;return f0.apply(this,arguments);};}   // react.js gave the same foes a second gun of its own, fired from the haze
if(window.DENS){const b0=DENS.beat;DENS.beat=function(){if(FRM.on()&&!G.en.some(e=>e.al&&/^(on|tell|charge|sweep)$/.test(e.al.ph)))return;return b0.apply(this,arguments);};}   // no rain of shots before the first foe of a wave stands in its place
NR.on('runStart',()=>{FRM.k=6;FRM.n=0;FRM.stood=0;FRM.t0=-9;FRM.grp=null;FRM.gt=-9;FRM.tgt=null;FRM.last=FRM.last2=-9;FRM.odd=0;FRM.sw=-9;FRM.bh=-2;FRM.log=[];});
}
