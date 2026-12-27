// ---------- printed missions with huge ships, first part: the pieces they share, and the two single ones (facts: content/missions.json; the parts of every mission: mission-kit.js; huge ships: huge.js) ----------
// more a mission may fill when it has huge:1 : size [feet along the player edges, feet between them]; exit(ship,bow,stern) = it leaves alive here, then flee(s,e); hugeGoal(s,bow,stern,m) for the computer's helm;
// hugeActs(s,list of ship cards) for more or fewer actions; noUse(s) = no cards and no action this turn; pickDial(s,go) = a rival picks the maneuver; reveal(s,m) = the maneuver a small ship really flies; dialOK(s,m)
const bigs=(r,t)=>G.ships.filter(s=>s.side===sideOf(r)&&s.huge&&!s.aft&&!s.body&&(!t||s.type===t)),bigLeft=(r,t)=>bigs(r,t).filter(inPlay),smalls=r=>newcomers(sideOf(r)).filter(s=>!s.huge);
// range from a huge ship to a shape: its nearer section counts
const bigGap=(s,P,at)=>{const f=at||s;return Math.min(polyGap(corners(f,80),P),polyGap(corners(sternOf(f),80),P))},gapTo=(s,o)=>s.huge?bigGap(foreOf(s),corners(o,B(o))):o.huge?bigGap(foreOf(o),corners(s,B(s))):baseDist(s,B(s),o,B(o));
// what is still on the mat of a ship that leaves: its distance to a shape
const restGap=(p,q,P)=>{let d=1e9;for(const x of [p,q])for(const c of perimeter(corners(x,80),6))if(c.x>=0&&c.y>=0&&c.x<=MATX&&c.y<=MAT)d=Math.min(d,polyPointDist(c,P));return d};
// how near a huge ship can come within two more moves: dist(bow pose); a way out counts as arrived
function bigRun(s,p,dist){const D=dialOf(s);let best=1e9;const off=x=>offBoard(x,80)||offBoard(sternOf(x),80);if(off(p))return hugeExit(s,p)?-60:900;for(const a of D){const p1=hugeAt(p,a,hugeLen(a));if(off(p1)){if(hugeExit(s,p1))return -40;continue}for(const b of D){const p2=hugeAt(p1,b,hugeLen(b));if(off(p2)){if(hugeExit(s,p2))best=Math.min(best,-20);continue}best=Math.min(best,dist(p2))}}return best>1e8?900:best}
// can it stay on the mat for n more moves? tried = a bound on the search
function bigStay(s,p,n){const D=dialOf(s).slice().sort((a,b)=>a.s-b.s);let tried=0;const go=(q,n)=>!n||D.some(m=>{if(tried++>6000)return false;const x=hugeAt(q,m,hugeLen(m));return !offBoard(x,80)&&!offBoard(sternOf(x),80)&&go(x,n-1)});return go(p,n)}
// upgrades worth up to n points for a huge ship that comes with the mission, beside the fixed ones
const bigFit=(p,fix,n,used)=>{const c=hugeCards(p,mEx(),PILOTS[p].pts+n,rnd,used||new Set(),fix);return {e:Object.assign(c.e,{fix:1}),cost:c.cost-PILOTS[p].pts}};
const twoCards=(a,b,n)=>{const used=new Set(),x=bigFit(a,[],n,used),y=bigFit(b,[],n-x.cost,used);return [x.e,y.e]};
const cardsFull=s=>{for(const x of sects(s))for(const u of x.ups)if(UPGRADES[u.id].en)u.en=UPGRADES[u.id].en;tank(s).en=cap(s)};
const spreadX=n=>p=>-Math.abs(um(p).x-(MW()/2+(n%2?1:-1)*Math.ceil(n/2)*130))/6;
const bigWait=s=>{for(const x of [s,mateOf(s)]){holdBack(x)}};
function bigArrive(s,S,k){for(const x of [s,mateOf(s)])Object.assign(x,{alive:true,docked:null,dial:null,x:-400,y:-400});mateOf(s).flags.unplaced=true;mShip(s,S,()=>{mark('arrive');showBody(s);lg(s.side,`${sname(s)} arrives.`);k()})}
// huge ships fly last and crush what lies where they stop: how likely that is for a pose (every maneuver of the huge ship counts the same)
function mCrush(s,p){let v=0;const P=corners(p,B(s)+8);for(const h of alive())if(h.huge&&!h.aft&&!h.body&&near(h,p)<420){const D=dialOf(h).filter(m=>{const q=hugeAt(h,m,hugeLen(m));return !offBoard(q,80)});if(D.length)v+=D.filter(m=>polyOverlap(P,hugePoly(hugeAt(h,m,hugeLen(m))))).length/D.length}return v*16}
// the steps of a set-up, one after the other
const mSteps=(l,k)=>mSeq(l,(f,nx)=>f(nx),k);
// the computer's small ships stay near the huge ship they guard
const mGuard=(s,p,t,d)=>t&&t.alive?-Math.max(0,near(p,mid(t))-(d||260))/50+Math.min(2,enemiesOf(s).filter(e=>!e.huge&&near(e,mid(t))<380).reduce((a,e)=>a+threatTo(s,p,e,soon(e)),0)*.6):0;
const hitBig=(s,p,t,w)=>{if(!t||!t.alive)return 0;const f=foreOf(t),q=hugeAt(f,{s:1,t:'S',d:0,hg:1},65);return Math.max(threatTo(s,p,f,q),threatTo(s,p,mateOf(f),sternOf(q)))*(w||2)-Math.max(0,Math.min(near(p,q),near(p,sternOf(q)))-240)/45};

// m8: three transports run to the jump point of their group
MSN.m8={box:'x5',huge:1,size:[4,3],n:'The Meeting Point',d:'Three transports race across the mat, each to its own jump point. The enemy already waits there.',facs:[0,1],init:0,win:['Bring 2 transports out, each at its own jump point.','Destroy 2 transports.'],
  how:['The number over a transport is the jump point it must leave at: part of it within range 1.','Assist: a transport lets another one at range 1-2 take a free action.','A transport that rams another one uses no cards and takes no action that turn.'],
  squads(){const used=new Set();return [[0,1,2].map(()=>bigFit('oxcrew',['m_retro'],10,used).e).concat(mSq(0,200,{min:3,max:8,ok:P=>!P.uniq||!used.has(uname(P))})),mSq(1,250,{min:4,max:10})]},
  setup(k){const M=G.ms,xs=[300,610,920],J=[],T=bigs(0),L=smalls(1),N=L.length;M.away=0;T.forEach((s,i)=>{for(const x of [s,mateOf(s)])x.name+=' '+(i+1)});
    const room=l=>{const g=3*RANGE+.5,q=40,x=l.slice().sort((a,b)=>a-b);let n=0,at=-g;for(const c of x.concat([MW()+g+q/2])){n+=Math.max(0,Math.floor((c-q/2-g-(at+g)+g+1e-6)/(q+g)));at=c+q/2}return n};
    const far=l=>l.reduce((a,t,i)=>a+near(T[i],t),0),give=l=>T.forEach((s,i)=>{s.goal=l[i].n;lg(F1(),`Transport ${i+1} must leave at jump point ${l[i].n}.`)});
    mSteps([
      nx=>mSeq(T,(s,n2)=>mShip(s,{hs:()=>[ahead(0),ahead(0)+.35,ahead(0)-.35],text:'The transport touches your edge, not within range 2 of a side edge.',why:(p,P)=>{const E=edgeGap(P);return E[0]>8?'It must touch your edge':E.side<=2*RANGE?'Too close to a side edge':''},also:xs.map(x=>mp({x,y:HGAP+41,h:Math.PI/2})),ai:p=>-near(um(p),{x:xs[T.indexOf(s)],y:120})},()=>n2()),nx),
      nx=>mSeq([1,2,3,4],(n,n2)=>mPut(F1(),{kind:'tok',tok:{k:'jump',sq:40,n},key:'token',what:'jump point',lockH:1,hs:()=>[0],title:`Place jump point ${n} of 4`,text:'At your edge, more than range 3 from the other jump points.',zones:[band(1,.6)],also:[0,1,2,3].map(i=>mp({x:22+(MW()-44)*i/3,y:MD()-21})),
        why:(p,P)=>edgeGap(P)[1]>8?'It must lie at your edge':J.some(t=>polyGap(P,tokPoly(t))<=3*RANGE)?'Too close to another jump point':room(J.map(t=>um(t).x).concat([um(p).x]))<4-n?'No room would be left for the others':'',ai:p=>-near(um(p),{x:22+(MW()-44)*(n-1)/3,y:MD()-21})},p=>{if(p)J.push(addTok({k:'jump',sq:40,n,x:p.x,y:p.y}));n2()}),nx),
      nx=>{let i=0;mSeq(L.slice().sort((a,b)=>psOf(a)-psOf(b)),(s,n2)=>{const c=J.map(t=>L.filter(s=>s.grp===t.n).length),q=Math.floor(N/4),r=N%4,open=J.filter((t,j)=>c[j]<q||c[j]===q&&c.filter(x=>x>q).length<r),want=J[i++%4],at=P=>J.find(t=>polyGap(P,tokPoly(t))<=RANGE);
        mShip(s,{text:'Within range 1 of a jump point. Every jump point gets the same number of ships, give or take one.',why:(p,P)=>{const t=at(P);return !t?'Not at a jump point':open.includes(t)?'':'This group is full'},zones:J.map(t=>[Math.max(0,t.x-160),Math.max(0,t.y-160),Math.min(MATX,t.x+160),Math.min(MAT,t.y+160)]),hs:()=>[ahead(1)],ai:p=>-near(p,want)/4},p=>{const t=p&&at(corners(p,B(s)));s.grp=t?t.n:want.n;n2()})},nx)},
      nx=>mShips(smalls(0),{zones:[band(0,3)],hs:()=>[ahead(0)],per:(s,n)=>({ai:p=>spreadX(n)(p)-Math.abs(um(p).y-230)/20})},nx),
      nx=>mAsk(F1(),'jump','Which jump point goes away?','Its ships stay.',J.map(t=>({k:''+t.n,l:'Jump point '+t.n,p:t,b:40})),()=>''+J.slice().sort((a,b)=>T.reduce((x,s)=>x+near(s,a)-near(s,b),0))[0].n,a=>{const gone=J.find(t=>t.n===+a);dropTok(gone);J.splice(J.indexOf(gone),1);nx()}),
      nx=>{if(!isHuman(F1())){give([[0,1,2],[0,2,1],[1,0,2],[1,2,0],[2,0,1],[2,1,0]].map(o=>o.map(i=>J[i])).sort((a,b)=>far(b)-far(a))[0]);return nx()}
        const l=[];mSeq(T,(s,n2)=>{const o=J.filter(t=>!l.includes(t));if(o.length===1){l.push(o[0]);return n2()}ask(F1(),'group',`Where must transport ${T.indexOf(s)+1} leave?`,'Each transport gets another jump point.',o.map(t=>({k:''+t.n,l:'Jump point '+t.n,p:t,b:40})),a=>{l.push(o.find(t=>t.n===+a));n2()})},()=>{give(l);nx()})}],k)},
  tokOf:s=>toksOf('jump').find(t=>t.n===s.goal),
  exit(s,p,q){const t=this.tokOf(s);return s.type==='oxen'&&!!t&&restGap(p,q,tokPoly(t))<=RANGE},
  flee(s){G.ms.away++;lg(s.side,`${sname(s)} jumps to safety: ${G.ms.away} of 2.`);checkWin()},
  noUse:s=>s.rammed===G.round,
  ram(s,o){if(s.type==='oxen'&&o.type==='oxen')s.rammed=G.round},
  check(){if(G.ms.away>=2)return mWin(0,'two transports are away.');return bigs(0).filter(s=>!inPlay(s)&&!s.fled).length>=2?mWin(1,'two transports are destroyed.'):false},
  line:r=>r?`Destroy 2 transports. Lost so far: ${bigs(0).filter(s=>!inPlay(s)&&!s.fled).length}.`:`Transports away: ${G.ms.away} of 2. Each leaves at the jump point with its number.`,
  marks:s=>s.goal&&!s.body?'To jump point '+s.goal:'',
  hugeGoal(s,p){const t=this.tokOf(s);return t?-bigRun(s,p,x=>near(x,t))/9:0},
  prey(){const T=bigLeft(0).filter(t=>t.alive),F=fleet(1).filter(o=>!o.huge),v=t=>remaining(t)*14+F.reduce((a,o)=>a+near(o,t),0)/Math.max(1,F.length);return T.sort((a,b)=>v(a)-v(b))[0]},
  goal(s,p){if(s.side===F1()){const t=this.prey();return t?hitBig(s,p,t,1.3):0}const T=bigLeft(0).filter(t=>t.alive).sort((a,b)=>near(a,s)-near(b,s))[0];return T?mGuard(s,p,T,300):0},worth(s,d){return d.huge?foreOf(d)===this.prey()?2.4:1.5:1}};
MACT('M_assist','Assist','Another transport at range 1-2 takes a free action at once.',{when:'m8',nofree:1,list(s){if(s.type!=='oxen'||NOM)return null;const l=bigLeft(0,'oxen').filter(o=>o!==s&&o.alive&&gapTo(s,o)<=2*RANGE&&actionsFor0(o).length);return l.length?l.map(o=>({k:o.id,l:'Assist transport '+(bigs(0).indexOf(o)+1),p:o,b:80})):null},
  ai(s,l){const i=l.findIndex(o=>actionsFor0(ship(o.k)).some(a=>a.a==='RV'&&a.ai));return i>=0&&!actionsFor0(s).some(a=>a.a==='RV'&&a.ai)?i:null},
  go(s,c,k){const t=ship(c.k),A=actionsFor0(t);lg(s.side,`${sname(s)} assists ${sname(t)}: a free action.`);const run=(a,x)=>{if(a==='skip'||!applyAction(t,a,x,()=>flushStress(k)))k()};if(!isHuman(s.side)){const b=aiAction(t,A);return run(b[0],b[1])}const o=actOpts(t,A);ask(s.side,'free',`${t.name}: free action`,'Assisted by the other transport.',o.concat([{k:'-',l:'No action'}]),a=>{const x=o.find(x=>x.k===a);x?run(x.a,x.arg):k()})}});
// the actions of a ship without those of the mission itself (an assist cannot hand on an assist)
let NOM=false;function actionsFor0(s){if(NOM)return [];NOM=true;const l=actionsFor(s);NOM=false;return l.filter(a=>!/^M_/.test(a.a))}

// m13: a wounded wing flees before a frigate until its own frigate comes
const FRONT=s=>s.arc==='T'?'F':s.arc;
MSN.m13={box:'x11',with:['x6'],needs:['x6'],huge:1,size:[3,4],n:'Run for It',d:'A frigate chases a small wing across deep space. Somewhere behind the rocks help is on its way.',facs:[0,1],init:0,win:['Bring 1 unique small ship over your edge.','Destroy every unique enemy ship.'],
  how:['While your frigate is away, small ships that look at their own edge fly slower: minus the speed of the enemy frigate.','After round 2 and 3 a hit on 1 die brings your frigate, after round 4 it comes for sure.','Only a unique small ship wins the race.'],
  squads(){const big=P=>P.uniq&&small(P);return [twoCards('longbow','longst',25).concat(mSq(0,125,{need:[big,big],min:3})),twoCards('maraud','marast',25).concat(mSq(1,100,{min:2,ok:small}))]},
  setup(k){const M=G.ms,help=bigs(0)[0];bigWait(help);M.help=help.id;mRocks(6,turnBy(0),(P,E)=>E.min<=RANGE?'Too close to an edge':!inZone(P,band(0,5,1))?'Must lie at range 2-5 of the edge the wing flees to':!rockGapOK(P,RANGE)?'Too close to another asteroid':'',()=>
    mShip(bigs(1)[0],{zones:[band(1,1)],text:'One section within range 1 of your edge.',ai:p=>-Math.abs(um(p).x-MW()/2)/6},()=>mShips(smalls(1),{zones:[band(1,2)],hs:()=>[ahead(1)],per:(s,n)=>({ai:spreadX(n+1)})},()=>
      mShips(smalls(0),{zones:[band(1,5)],lockH:1,hs:()=>[ahead(1)],text:'Within range 5 of the enemy edge, facing your own edge.',per:(s,n)=>({ai:p=>spreadX(n)(p)-Math.max(0,toEdge(0,p)-(MD()-5*RANGE+30))/4})},k))),{ai:p=>-Math.abs(um(p).x-MW()/2)/12,text:'At range 2-5 of the edge the wing flees to.'})},
  act(k){const M=G.ms,f=bigs(1)[0];M.slow=0;if(f.alive&&ship(M.help).docked==='wait'&&f.dial!=null){M.slow=dialOf(f)[f.dial].s;lg(F1(),`${sname(f)} shows its dial: speed ${M.slow}. Ships that flee ahead of it are ${M.slow} slower.`)}k()},
  flees:s=>s.side===F0()&&!s.huge&&B(s)<60&&Array.from({length:46},(_,i)=>mp({x:MW()*i/45,y:0})).some(p=>inArc(s,p,FRONT(s),B(s))),
  reveal(s,m){const n=G.ms.slow;if(!n||m.s<2||!this.flees(s))return m;const v=Math.max(1,m.s-n);lg(s.side,`${sname(s)} is chased: speed ${m.s} becomes ${v}.`);return Object.assign({},m,{s:v})},
  endEnd(k){const M=G.ms,h=ship(M.help);if(h.docked!=='wait'||G.round<2)return k();let come=G.round>=4;if(!come){const f=rollN(ATK_FACES,1)[0];come=f==='hit';lg(F0(),`Distress call: rolls ${f}. ${come?'Help is here!':'No answer yet.'}`)}if(!come)return k();bigArrive(h,{key:'reinforce',zones:[band(0,1)],text:'One section within range 1 of your edge.',ai:p=>-Math.abs(um(p).x-MW()/2)/6},()=>{cardsFull(h);M.slow=0;k()})},
  star:s=>s.side===F0()&&!s.huge&&!!PILOTS[s.pilot].uniq,
  fleeOK(s,e){return this.star(s)&&B(s)<60&&e===0},flee(s){mWin(0,`${sname(s)} got away.`)},
  check(){return G.ships.some(s=>this.star(s)&&inPlay(s))?false:mWin(1,'every unique ship is destroyed.')},
  line(r){const w=ship(G.ms.help).docked==='wait';return r?`Destroy the unique ships: ${crew(0).filter(s=>this.star(s)).length} left.`:`Fly a unique small ship over your edge.${w?` Your frigate comes after round ${G.round>3?4:'2, 3 or 4'}.`:''}`},
  marks(s){return this.star(s)?'Unique':''},
  goal(s,p,m){if(s.side===F1()){const t=crew(0).filter(o=>this.star(o)&&o.alive).sort((a,b)=>toEdge(0,a)-toEdge(0,b))[0];return mHunt(s,p,t,1.7)}return this.star(s)&&B(s)<60?mLook(s,p,m,q=>msFleeOK(s,q)?30:-Math.max(0,toEdge(0,q))/16)-(mWayOut(s,p,m,2)||toEdge(0,p)<220?0:20):mDodge(s,p,.3)},
  hugeGoal:(s,p)=>s.side===F1()?-bigRun(s,p,x=>Math.abs(toEdge(0,x)-250)+Math.abs(um(x).x-MW()/2)*.4)/40:0,worth(s,d){return this.star(d)?2.2:1}};
