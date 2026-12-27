// ---------- the printed mission with exactly three sides (box x10, m12): everybody against everybody, one champion each (facts: content/missions.json; the parts of every mission: mission-kit.js) ----------
// roles 0, 1, 2 = facs[0..2]; order = the order of play. The mat is turned so that side 0 always has its own edge at the bottom
const turnQ=(p,q)=>{q=((q%4)+4)%4;let {x,y}=p;for(let i=0;i<q;i++)[x,y]=[MAT-y,x];return {x,y,h:normA((p.h||0)+q*Math.PI/2)}};// q quarter turns to the left round the middle of the mat
const HOMEQ=[2,3,1],qOf=r=>HOMEQ[r]-HOMEQ[roleOf(0)];// on the sheet: role 0 at the top edge, role 1 at the left one, role 2 at the right one
const fromHome=(r,p)=>turnQ(p,qOf(r));// a pose seen from the edge of role r, laid on the mat
// the setup areas: range 1 deep and range 3 long, in the middle of the top edge, at the lower end of the left and of the right one
const HOMEX=[[MAT/2-150,MAT/2+150],[MAT-300,MAT],[0,300]],homeZ=r=>{const [a,b]=HOMEX[r],P=[fromHome(r,{x:a,y:0}),fromHome(r,{x:b,y:RANGE})];return [Math.min(P[0].x,P[1].x),Math.min(P[0].y,P[1].y),Math.max(P[0].x,P[1].x),Math.max(P[0].y,P[1].y)]};
const zonePoly=z=>[V(z[0],z[1]),V(z[2],z[1]),V(z[2],z[3]),V(z[0],z[3])];
// is there still room for n more round pieces (radius r) more than gap apart from everything in the list? ok(p) = may one stand here? A search that gives up after a while and then says yes
const gridOf=([x0,y0,x1,y1])=>Array.from({length:100},(_,i)=>({x:x0+(x1-x0)*(i%10)/9,y:y0+(y1-y0)*(i/10|0)/9}));
function roomFor(n,r,gap,ok,box,grid){if(n<1)return true;const C=(grid||gridOf(box)).filter(ok);let tried=0;
  const go=(L,n)=>{if(!n)return true;if(L.length<n)return false;for(let i=0;i<L.length;i++){if(tried++>1500)return true;if(go(L.slice(i+1).filter(q=>near(q,L[i])>2*r+gap),n-1))return true}return false};return go(C,n)}
// asteroids: what the ones already lying there leave free is worked out once for each of them
let RROOM={};const rockRoom=(n,P,gap,box,ok)=>{if(n<1)return true;const k=[G.seed,G.rocks.length,gap,box].join();if(RROOM.k!==k||RROOM.g!==G)RROOM={k,g:G,l:gridOf(box).filter(p=>(!ok||ok(p))&&G.rocks.every(o=>polyPointDist(p,rockPoly(o))>40+gap))};let cx=0,cy=0,far=0;for(const p of P){cx+=p.x/P.length;cy+=p.y/P.length}for(const p of P)far=Math.max(far,Math.hypot(p.x-cx,p.y-cy));
  return roomFor(n,40,gap,p=>{const d=Math.hypot(p.x-cx,p.y-cy);return d>40+gap+far||d>40+gap&&polyPointDist(p,P)>40+gap},box,RROOM.l)};

// when a start zone is full, the ship starts at the nearest free spot beside it
function squeeze(s,z,k){const b=B(s)+2,c={x:(z[0]+z[2])/2,y:(z[1]+z[3])/2},h=inward(c,s.side);let best=null,bd=1e9;for(let x=b/2+2;x<MATX-b/2-2;x+=8)for(let y=b/2+2;y<MAT-b/2-2;y+=8){const p={x,y,h},d=near(p,c);if(d>=bd||offBoard(p,b))continue;const P=corners(p,b);if(alive().some(o=>o!==s&&!o.flags.unplaced&&polyOverlap(P,corners(o,B(o))))||G.rocks.some(o=>polyOverlap(P,rockPoly(o))))continue;bd=d;best=p}
  if(best){Object.assign(s,best);lg(s.side,`${sname(s)} starts beside its zone: there is no room inside.`)}k()}
// like mShips, with that way out
function mShipsIn(l,S,z,k){let n=0;mSeq(l.slice().sort((a,b)=>psOf(a)-psOf(b)),(s,nx)=>{const X=Object.assign({},S,S.per?S.per(s,n++):{}),w=X.why;X.why=(p,P)=>offBoard(p,B(s))?'Off the mat':w?w(p,P):'';mShip(s,X,p=>p?nx():squeeze(s,z,nx))},k)}
const ORDERS=[['Weave','+1 agility until the end of the round'],['First shot','counts as pilot skill 12 in combat'],['Steady hands','every maneuver is green this round']];
const given=(s,o)=>msIs('m12')&&(G.ms.give||[]).some(g=>g.id===s.id&&g.o===o&&(o===2||g.up));
MSN.m12={box:'x10',with:['w1','w2'],big:1,bigL:['One champion each','100 points each'],n:'Three Hunters',d:'Three hunters want the same prize. Everybody fights everybody, one is left.',facs:[0,1,2],order:[1,0,2],stars:['Jax Harrow','Bram Voss','Beta Reaver'],
  win:['Be the last side flying.','Be the last side flying.','Be the last side flying.'],
  how:['Two rivals, and they fight each other, too.','A side that loses its champion is out: its other ships are lost with it.','Every round you may give your champion, or a friend at range 1-3 of it, one of 3 secret orders. Each order works once.'],
  squads(){if(!G.ms.big)return [SQ('jax+u_brakk+u_slip+t_lucky'),SQ('bram+u_beam+u_seismic+m_stealth+u_will'),SQ('reavb+u_ionlance+u_mangle+u_corr+u_hotshot+u_seismic+t_link')];const a=mSq(0,100,{max:7}),ban=l=>l.flatMap(e=>[PILOTS[e.p]].concat(e.u.map(u=>UPGRADES[u]))).filter(X=>X.uniq).map(uname),no=l=>({max:7,ok:P=>!P.uniq||!l.includes(uname(P)),upOk:U=>!U.uniq||!l.includes(uname(U))}),b=mSq(1,100,no(ban(a)));return [a,b,mSq(2,100,no(ban(a).concat(ban(b))))]},
  rims(){const E=[0,0,0,0],at=['0','R','1','L'],ix={0:0,1:1,L:2,R:3};for(const r of [0,1,2])E[ix[at[((qOf(r)%4)+4)%4]]]=sideOf(r)+1;return E},// whose edge is the bottom, the top, the left and the right one
  setup(k){const M=G.ms,by=i=>this.order[i%3],Z=[0,1,2].map(homeZ);M.left=[[0,1,2],[0,1,2],[0,1,2]];M.out=[];M.fell={};M.give=[];
    const free=p=>Z.every(z=>polyPointDist(p,zonePoly(z))>40);
    mRocks(6,by,(P,E)=>Z.some(z=>polyOverlap(P,zonePoly(z)))?'Not inside a start zone':!rockGapOK(P,2*RANGE)?'Too close to another asteroid':!rockRoom(5-G.rocks.length,P,2*RANGE,[40,40,MAT-40,MAT-40],free)?'No room would be left for the others':'',()=>
      mSeq(this.order,(r,nx)=>mShipsIn(newcomers(sideOf(r)),{zones:[Z[r]],hs:()=>[fromHome(r,{x:0,y:0,h:Math.PI/2}).h],text:'In your start zone, facing any way.',per:()=>({ai:G.ms.big?p=>-near(p,{x:Z[r][0],y:Z[r][1]})/3:p=>-near(p,{x:(Z[r][0]+Z[r][2])/2,y:(Z[r][1]+Z[r][3])/2})/9})},Z[r],nx),()=>
        mSeq(this.order,(r,nx)=>{const l=newcomers(sideOf(r));mWhich(sideOf(r),'lead','Who is your champion?','If this ship is lost, all your ships are lost.',l.length>1?l:[],null,strong,s=>{(M.lead=M.lead||{})[r]=(s||l[0]).id;nx()})},k)),{text:'Outside the three start zones and beyond range 2 of the other asteroids.'})},
  lead:r=>ship((G.ms.lead||{})[r]),isLead:s=>Object.values(G.ms.lead||{}).includes(s.id),
  // start of a round: each side may lay one unused order face down
  plan(k){const M=G.ms;M.give=[];mSeq(this.order.filter(r=>!M.out.includes(r)),(r,nx)=>{const side=sideOf(r),c=this.lead(r),L=M.left[r];if(!c.alive||!L.length)return nx();const who=fleet(r).filter(s=>within(s,c,3)),lay=(o,s)=>{M.give.push({r,id:s.id,o});L.splice(L.indexOf(o),1);mark('order'+o);lg(side,`${sideName(side)} lays a secret order on ${sname(s)}.`);nx()};
      mAsk(side,'order','Give a secret order?',`It works this round and once only. Rivals see it when the ships move.`,L.map(o=>({k:''+o,l:ORDERS[o][0]+': '+ORDERS[o][1]})).concat([{k:'-',l:'No order this round',pri:1}]),()=>this.pickOrder(r,c),a=>{if(a==='-')return nx();if(who.length<2)return lay(+a,c);mWhich(side,'orderto','Which ship gets the order?','Your champion, or a friend at range 1-3 of it.',who,null,l=>c,s=>lay(+a,s))})},()=>{G.phase='plan';k()})},
  pickOrder(r,c){const L=G.ms.left[r],E=enemiesOf(c),d=Math.min(...E.map(e=>near(e,c))),has=o=>L.includes(o);if(d>520)return '-';if(c.stress&&has(2))return '2';const hot=E.filter(e=>threatTo(e,soon(e),c,soon(c))>0).length;
    if(has(0)&&(hot>1||hot&&remaining(c)<6))return '0';if(has(1)&&d<330&&E.some(e=>psOf(e)>=psOf(c)))return '1';return has(0)&&hot&&rnd(2)?'0':'-'},
  act(k){for(const g of G.ms.give){const s=ship(g.id);if(!s.alive)continue;g.up=1;if(g.o===1)s.flags.psT=12;mark('reveal');lg(s.side,`${sname(s)} has the order ${ORDERS[g.o][0]}: ${ORDERS[g.o][1]}.`)}k()},
  endEnd(k){G.ms.give=[];k()},
  lost(s){const M=G.ms;for(const r of [0,1,2])if(this.lead(r)===s&&!M.fell[r])M.fell[r]={ps:G.inCombat&&G.cur?psOf(ship(G.cur)):null}},
  // out only after every attack of the same pilot skill
  shooting:f=>!!f&&f.ps!=null&&G.inCombat&&G.oi<G.order.length&&psOf(ship(G.order[G.oi]))===f.ps,
  check(){const M=G.ms;for(const r of [0,1,2])if(!M.out.includes(r)&&!inPlay(this.lead(r))&&!this.shooting(M.fell[r])){M.out.push(r);const l=crew(r).filter(s=>s.alive);lg(sideOf(r),`${sayWho(r)} lost its champion and is out.`);for(const s of l)if(s.alive)destroy(s,`${sname(s)} gives up the hunt.`);if(G.winner)return true}
    const L=[0,1,2].filter(r=>!M.out.includes(r));return L.length>1?false:L.length?mWin(L[0],'every rival is gone.'):mDraw('the last champions fell together.')},
  line(r){const L=[0,1,2].filter(x=>x!==r&&!G.ms.out.includes(x));return G.ms.out.includes(r)?'Your champion is lost: you are out. The others fight on.':!L.length?'':`Destroy ${L.map(x=>`${this.lead(x)?shortName(this.lead(x)):'a champion'} (${sayWho(x)})`).join(' and ')}.`},
  marks(s){const g=G.ms.give.find(g=>g.id===s.id),r=roleOf(s.side);return [this.isLead(s)&&crew(r).length>1?'Champion':'',g?g.up||isHuman(s.side)?ORDERS[g.o][0]:'Secret order':''].filter(Boolean).join(', ')},
  goal(s,p){const t=[0,1,2].map(r=>this.lead(r)).filter(t=>t.side!==s.side&&t.alive).sort((a,b)=>remaining(a)*30+near(a,s)-remaining(b)*30-near(b,s))[0];return mHunt(s,p,t,.8)},
  worth(s,d){return this.isLead(d)?1.4:1}};
on('agi',s=>given(s,0)?1:0);on('color',(c,s)=>given(s,2)?'g':c);
