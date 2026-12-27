// ---------- the campaign of the trade route (box x20): five battles around one cruiser that picks its friends (facts: content/missions.json c1 to c3; rosters and progress sheet: campaigns.js) ----------
// role 0 = the outlaws with the cruiser, role 1 = the opponent. One command may fly ships of several factions (mix:1): friends are the ships of the same command
const TR=()=>bigs(0,'trader')[0],offP=P=>P.some(offPt),aliveTR=()=>!!TR()&&TR().alive;
const allyShips=()=>smalls(0).filter(s=>facOf(s)!==2),ownShips=()=>smalls(0).filter(s=>facOf(s)===2);
// the cruiser's own cards are printed on its sheet, n points more for a battle outside the campaign
const cruiser=n=>bigFit('trader1',['u_heavyt'],n).e,GNAT=()=>({p:'gnatling',u:['t_heavy','u_arc','m_ionflow']}),noDup=l=>{const ban=l.flatMap(e=>[PILOTS[e.p]].concat(e.u.map(u=>UPGRADES[u]))).filter(X=>X.uniq).map(uname);return {ok:P=>!P.uniq||!ban.includes(uname(P)),upOk:U=>!U.uniq||!ban.includes(uname(U))}};
const xSquad=(f,n,o,l)=>mSq(f,n,Object.assign({},noDup(l||[]),o));
// who won before: from the campaign, else a die
function prevWon(k){const M=G.ms;if(M.cp&&M.cp.prev!=null)M.prev=M.cp.prev;else{const f=rollN(ATK_FACES,1)[0];M.prev=f==='hit'||f==='crit'?0:1;lg(-1,`Who won the battle before? The die shows ${f}: ${sideName(sideOf(M.prev))}.`)}k()}
// energy on the ship card only; the cards start empty, no sheet of this campaign fills them
const onlyShip=(s,n)=>{for(const x of sects(s))for(const u of x.ups)if(UPGRADES[u.id].en)u.en=0;tank(s).en=Math.min(n==null?99:n,cap(s))};
// a ship from the reserve joins: S = where, none = the button to do without
function mCall(side,e,S,none,put){addShip(side,{p:e.p,u:(e.u||[]).slice(),tag:e.id||e.tag});const s=G.ships[G.ships.length-1];if(e.id)s.tag=e.id;mShip(s,Object.assign({key:'reinforce'},S),p=>{if(!p){G.ships.splice(G.ships.indexOf(s),1);return put(null)}mark('reinforce');lg(side,`${sname(s)} joins the fight.`);hkSeq('deployed',()=>put(s),s)},none)}
const eName=e=>`${PILOTS[e.p].n}, ${pilotCost(e)} points`,eBest=l=>l.slice().sort((a,b)=>pilotCost(b)-pilotCost(a))[0];
const CMS=o=>Object.assign({box:'x20',needs:['x10'],with:['x10','w1','w2'],camp:'C',huge:1,mix:1,alone:1,init:0,ready(k){cpDamage(TR(),k)},hugeGoal:(s,p)=>bigSafe(s,p,4),worth:(s,d)=>d.huge?1.6:1},o);
// dice of a try that is no attack: a attack dice against d defence dice, nothing is modified. True = at least 1 hit or crit is left
function mTry(s,word,a,d){const A=rollN(ATK_FACES,a),D=rollN(DEF_FACES,d),ok=cnt(A,'hit')+cnt(A,'crit')>cnt(D,'evade');mark(ok?'tryok':'tryno');lg(s.side,`${sname(s)} ${word}: ${diceText(A)} against ${diceText(D)}. ${ok?'It works!':'It fails.'}`);return ok}

// c1: three squadrons on the mat, the outlaws pick their friends in round 1
const discWhy=c=>(p,P)=>{const at=cornerP(c);return P.some(q=>near(q,at)>3*RANGE)?'Not within range 3 of the corner':''},inDisc=(c,o)=>Object.assign({zones:[cornerZ(c,3)],why:discWhy(c),text:'Within range 3 of the lit corner.',hs:()=>[Math.atan2(MAT/2-cornerP(c).y,MATX/2-cornerP(c).x)],ai:p=>-Math.abs(near(p,cornerP(c))-190)/8},o);
const FN=f=>FACTIONS[f].n;
MSN.c1=CMS({edges:[[],[]],n:'Sale Gone Bad',d:'A secret sale, a buyer and a patrol. The outlaws must pick a side at once.',facs:[2,1],roles:['Outlaws with the cruiser','Both squadrons, then one of them'],start:r=>r?'Your two squadrons start in opposite corners.':'You start in the bottom left corner.',
  win:['After round 8 the cruiser and 1 small or large ship still fly.','Destroy the cruiser, or all its small and large friends.'],
  how:['Round 1: the outlaws pick the Compact or the Armada as friends and fly their ships, too.','After round 1 up to 60 points of new enemies come from the corner behind.','The cruiser and 1 friend must last 8 rounds.'],
  squads(){return this.draw({})},draw(){const a=xSquad(1,60,{max:5}),b=xSquad(0,60,{max:5},a),c=xSquad(1,60,{max:5},a.concat(b)),d=xSquad(0,60,{max:5},a.concat(b,c));if(G.ms)G.ms.res=[[],c.concat(d)];return [[{p:'trader1',u:['u_heavyt'],fix:1},GNAT()],a.concat(b)]},
  setup(k){const M=G.ms;if(M.cp)M.res=M.cp.res;G.nm={[F1()]:'Compact and Armada'};const box=[3*RANGE+40,3*RANGE+40,MATX-3*RANGE-40,MAT-3*RANGE-40],cs=[0,1,2,3].map(i=>({x:box[i%2*2],y:box[i>1?3:1]}));
    mSteps([nx=>mRocks(4,()=>0,(P,E)=>E.min<=3*RANGE?'Too close to an edge':!rockGapOK(P,RANGE)?'Too close to another asteroid':!rockRoom(3-G.rocks.length,P,RANGE,box)?'No room would be left for the others':'',nx,{ai:p=>-Math.min(...cs.map(c=>near(p,c)))/2,zones:[[3*RANGE,3*RANGE,MATX-3*RANGE,MAT-3*RANGE]],text:'In the middle: beyond range 3 of every edge and range 1 of the others.'}),
      nx=>mShip(TR(),inDisc('bl',{whole:1,ai:p=>-near(p,cornerP('bl'))/9}),()=>nx()),
      nx=>mShipsIn(smalls(0),inDisc('bl'),cornerZ('bl',3),nx),
      nx=>mShipsIn(smalls(1).filter(s=>facOf(s)===1),inDisc('tl'),cornerZ('tl',3),nx),
      nx=>mShipsIn(smalls(1).filter(s=>facOf(s)===0),inDisc('br'),cornerZ('br',3),nx),
      nx=>{onlyShip(TR(),4);nx()}],k)},
  plan(k){const M=G.ms;if(G.round!==1||M.ally!=null)return k();const L=f=>smalls(1).filter(s=>facOf(s)===f),v=f=>L(f).reduce((a,s)=>a+s.cost,0)+rnd(12);
    mAsk(F0(),'ally','Who are your friends?','You fly their ships from now on. The others are your enemies.',[0,1].map(f=>({k:''+f,l:`Help the ${FN(f)}`,p:mid1(L(f)),b:60})),()=>v(0)>v(1)?'0':'1',a=>{const f=+a,l=L(f);M.ally=f;for(const s of l){s.side=F0();s.own=0;G.pts[F0()]+=s.cost;G.pts[F1()]-=s.cost}G.fac[F1()]=1-f;G.nm=null;M.rk=(M.rk||0)+1;/* new colours on the mat */mark('ally'+f);lg(F0(),`${sideName(F0())} joins forces with the ${FN(f)}. Enemies: the ${FN(1-f)}.`);
      const turn=s=>{s.h=normA(s.h+Math.PI);s.turnd=!s.turnd;mark('turn')};
      if(!isHuman(F0())){for(const s of l){const E=enemiesOf(s).sort((a,b)=>near(a,s)-near(b,s))[0];if(E&&dot(sub(E,s),fwd(s.h))<0)turn(s)}return k()}
      const again=()=>ask(F0(),'turn','Turn your new friends round?','Tap a ship to turn it by 180 degrees.',l.map(s=>({k:s.id,l:(s.turnd?'Turn back ':'Turn ')+shortName(s),p:{x:s.x,y:s.y,h:s.h},b:B(s)})).concat([{k:'-',l:'Ready',pri:1}]),a=>{if(a==='-')return k();turn(ship(a));again()});again()})},
  endEnd(k){const M=G.ms;if(G.round>=8){mWin(0,'the cruiser lasted 8 rounds.');return k()}if(G.round!==1)return k();const l=M.res[1].filter(e=>facP(e.p)===1-M.ally);let sum=0;
    mSeq(l,(e,nx)=>{if(sum+pilotCost(e)>60)return nx();mCall(F1(),e,inDisc('tr',{ai:p=>-near(p,mid(TR()))/9}),'Leave it in the reserve',s=>{if(s)sum+=s.cost;G.phase='end';nx()})},k)},
  check(){if(!inPlay(TR()))return mWin(1,'the cruiser is lost.');return smalls(0).some(inPlay)?false:mWin(1,'the cruiser has no friends left.')},
  line(r){const n=smalls(0).filter(inPlay).length;return G.ms.ally==null?(r?'The outlaws choose who they help.':'Choose who you help.'):r?`Destroy the cruiser or its last ${pl(n,'friend')}. Round ${G.round} of 8.`:`Keep the cruiser and 1 friend alive: round ${G.round} of 8. Enemies: ${FN(1-G.ms.ally)}.`},
  marks:s=>'',hugeGoal:(s,p)=>bigSafe(s,p,8-G.round),
  goal(s,p){if(!TR().alive)return 0;return s.side===F1()?hitBig(s,p,TR(),.9):mGuard(s,p,TR(),340)}});
const mid1=l=>l.length?{x:l.reduce((a,s)=>a+s.x,0)/l.length,y:l.reduce((a,s)=>a+s.y,0)/l.length,h:0}:{x:MATX/2,y:MAT/2,h:0};

// c2a: five data tokens on the enemy ships; three over the far edge decide
const touchSpots=(c,b,r)=>{const o=[];for(let i=0;i<4;i++)for(const t of [-.5,0,.5]){const f=c.h+i*Math.PI/2;o.push(Object.assign(add(add(c,mul(fwd(f),b/2+r+1)),mul(leftOf(f),b*t)),{h:0}))}return o};
const gapH=(s,P)=>s.huge?bigGap(foreOf(s),P):polyGap(corners(s,B(s)),P);
const looseIntel=()=>toksOf('intel');
MSN.c2a=CMS({size:[3,6],n:'Data Raid',d:'A fleet carries five data tokens. The outlaws and their new friends want three of them.',facs:[2,1],roles:['Raiders with the cruiser','The fleet with the data'],start:()=>'You start at the left end.',
  win:['Bring 3 data tokens over the enemy edge.','Bring 3 data tokens over the outlaws\' edge, or destroy all of them.'],
  how:['Raiders at range 1 of a data carrier may steal instead of shooting. The cruiser does it at range 1-3.','A lost carrier drops its data. Any ship at range 1 may pick 1 up: an action.','Raiders kept back join after combat, at range 1 of any edge.'],
  squads(){return this.draw({})},draw(){const c=cruiser(10);return [[c].concat(xSquad(2,100,{min:3,max:8},[c])),mSq(1,150,{min:5,max:10})]},
  setup(k){const M=G.ms;M.away=[0,0];M.drops=[];const S=smalls(1);for(const s of G.ships)s.intel=0;
    mSteps([prevWon,nx=>mRocks(9,()=>0,usual(1,1),nx,{deb:i=>i>5,ai:p=>-Math.abs(toEdge(0,p)-MD()/2-60)/6}),
      nx=>mShipsIn(S,{zones:[band(1,3)],hs:()=>[ahead(1)],text:'Within range 3 of your edge.',per:(s,n)=>({ai:p=>spreadX(n)(p)-Math.abs(toEdge(1,p)-230)/20})},band(1,3),nx),
      nx=>{let i=0;const more=()=>{const l=S.filter(s=>s.intel<(s.base==='L'?2:1));if(i>=5||!l.length)return nx();i++;mWhich(F1(),'intel',`Who carries data token ${i} of 5?`,'A small ship takes 1, a large ship up to 2.',l,null,l=>l.slice().sort((a,b)=>remaining(b)+b.agi*2-remaining(a)-a.agi*2)[0],s=>{s.intel++;more()})};more()},
      nx=>{const max=M.prev===0?2:1,held=[];const more=()=>{const l=smalls(0).filter(s=>!held.includes(s));if(held.length>=max||l.length<2)return nx();const take=s=>{if(!s)return nx();held.push(s);holdBack(s);s.flags.unplaced=false;more()};if(!isHuman(F0()))return take(l.slice().sort((a,b)=>a.cost-b.cost)[0]);askNames(F0(),'hold',`Keep a ship back? ${held.length} of ${max}`,'It may join after any combat, at range 1 of any edge.',l,'No, all fly now',take)};more()},
      nx=>mShip(TR(),{whole:1,zones:[band(0,6)],hs:()=>[ahead(0),ahead(0)+.35,ahead(0)-.35],text:'Within 2 rulers (range 6) of your edge.',ai:p=>-Math.abs(toEdge(0,p)-430)/9-Math.abs(um(p).x-MW()/2)/12},()=>nx()),
      nx=>mShipsIn(smalls(0).filter(s=>s.alive),{zones:[band(0,6)],hs:()=>[ahead(0)],text:'Within 2 rulers (range 6) of your edge.',per:(s,n)=>({ai:p=>spreadX(n+1)(p)-Math.abs(toEdge(0,p)-560)/7})},band(0,6),nx),
      nx=>{onlyShip(TR());nx()}],k)},
  held:()=>G.ships.filter(s=>s.side===F0()&&s.docked==='wait'),
  // held ships, and data that fell while a person had no time to lay it down
  settle(k){const M=G.ms,l=M.drops;M.drops=[];mSeq(l,(d,nx)=>{const t=tokById(d.t);if(!t||!isHuman(d.side))return nx();G.toks=G.toks.filter(x=>x!==t);const base=corners(d.at,d.b),pt=()=>G.toks.push(t);
      mPut(d.side,{kind:'tok',tok:t,key:'token',what:'data token',lockH:1,hs:()=>[0],title:'Lay down the data',text:d.touch?'It must touch the base of the lost ship.':'Within range 1 of where the ship left.',zones:[[d.at.x-170,d.at.y-170,d.at.x+170,d.at.y+170]],spots:null,also:[{x:t.x,y:t.y,h:0}].concat(touchSpots(d.at,d.b,t.r)),noise:0,ai:p=>-near(p,t),why:(p,P)=>{const g=polyGap(P,base);return d.touch?g>8?'It must touch the lost ship':polyPointDist(p,base)<t.r-6?'On top of the lost ship':'':g>RANGE?'Too far from where the ship left':''}},p=>{if(p){t.x=p.x;t.y=p.y}pt();nx()})},k)},
  drop(s){const n=s.intel,b=B(s),off=offBoard(s,b),side=off?s.side:s.side===F0()?F1():F0();s.intel=0;const at={x:s.x,y:s.y,h:s.h},C=off?Array.from({length:60},(_,i)=>({x:s.x+Math.cos(i*Math.PI/6)*(20+i*1.6),y:s.y+Math.sin(i*Math.PI/6)*(20+i*1.6),h:0})).filter(p=>polyGap(circle(p,SAT_R),corners(at,b))<=RANGE):touchSpots(at,b,SAT_R);
    const ok=C.filter(p=>!offP(circle(p,SAT_R))),L=o=>Math.min(999,...alive().filter(x=>(x.side===side)===o&&x!==s).map(x=>near(x,p0))),v=p=>{p0=p;return L(false)-L(true)};let p0=null;ok.sort((a,c)=>v(c)-v(a));
    for(let i=0;i<n;i++){const p=ok[i%Math.max(1,ok.length)]||{x:Math.max(SAT_R,Math.min(MATX-SAT_R,s.x)),y:Math.max(SAT_R,Math.min(MAT-SAT_R,s.y))},t=addTok({k:'intel',r:SAT_R,x:p.x,y:p.y});G.ms.drops.push({t:t.id,side,at,b,touch:!off})}mark('drop');lg(side,`${pl(n,'data token')} of ${sname(s)} ${n>1?'lie':'lies'} on the mat.`)},
  lost(s){if(s.intel)this.drop(s)},
  cbt(k){this.settle(k)},endStart(k){this.settle(k)},
  cbtEnd(k){this.settle(()=>{const l=this.held();if(!l.length)return k();const E=fleet(1).filter(s=>s.intel).concat(fleet(1)),zones=[band(0,1),band(1,1),sideBand('l',1),sideBand('r',1)],go=s=>{if(!s)return k();Object.assign(s,{alive:true,docked:null,dial:0,x:-400,y:-400,intel:0});mShip(s,{key:'reinforce',zones,text:'Anywhere within range 1 of an edge.',ai:p=>E.length?-Math.abs(near(p,E[0])-150)/9:0},p=>{if(p){mark('ambush');lg(s.side,`Ambush! ${sname(s)} joins the fight.`)}else holdBack(s);G.phase='combat';k()},isHuman(s.side)?'Not this round':null)};
      if(isHuman(F0())){if(l.length>1)return askShipName(F0(),l,go);return go(l[0])}const near1=E.some(e=>{const g=edgeGap(corners(e,B(e)));return g.min<2*RANGE});go(near1||G.round>=3?l[0]:null)})},
  range:s=>s.huge?3*RANGE:RANGE,
  instead(s){if(s.side!==F0())return [];return enemiesOf(s).filter(e=>e.intel>0&&gapH(s,corners(e,B(e)))<=this.range(s)).sort((a,b)=>a.agi-b.agi).map(e=>e.id)},
  // the better of the printed primary value and the value of a ready secondary weapon
  force:s=>Math.max(s.atk||0,...s.ups.filter(u=>!u.gone&&!u.cov&&UPGRADES[u.id].wpn).map(u=>UPGRADES[u.id].wpn.atk||0)),
  word:'Steal',wordFor:'data',wordHint:'Steal data, or shoot',
  doInstead(s,id,k){const d=ship(id);if(mTry(s,`reaches for the data of ${sname(d)}`,this.force(s),d.agi)){d.intel--;s.intel=(s.intel||0)+1;fx('token',{id:s.id,k2:'focus'})}k()},
  fleeOK:(s,e)=>s.intel>0&&e===(s.side===F0()?1:0),exit(s,p,q){return s.type==='trader'&&s.intel>0&&outEdge(p,q)===1},
  flee(s){const r=roleOf(s.side),M=G.ms;M.away[r]+=s.intel;lg(s.side,`${sname(s)} carries ${pl(s.intel,'data token')} away: ${M.away[r]} of 3.`);s.intel=0;checkWin()},
  check(){const M=G.ms;if(M.away[0]>=3)return mWin(0,'three data tokens are theirs.');if(M.away[1]>=3)return mWin(1,'the data is safe.');return crew(0).length?false:mWin(1,'every raider is destroyed.')},
  line(r){const M=G.ms,n=fleet(r).reduce((a,s)=>a+(s.intel||0),0);return r?`Fly the data over the outlaws' edge: ${M.away[1]} of 3 away, ${n} aboard. Or destroy every raider.`:`Steal data and fly it over the enemy edge: ${M.away[0]} of 3 away, ${n} aboard.`},
  marks:s=>s.intel?`Data ${s.intel}`:'',
  goal(s,p,m){const r=roleOf(s.side),t=1-r,run=q=>msFleeOK(s,q)?34:-Math.max(0,toEdge(t,q))/15,M=G.ms,all=M.away[r]+fleet(r).reduce((a,x)=>a+(x.intel||0),0);if(s.intel&&(r||all>=3||remaining(s)<3||toEdge(t,s)<500||!enemiesOf(s).some(e=>e.intel)))return mLook(s,p,m,run)-(mWayOut(s,p,m,2)||toEdge(t,p)<220?0:20)+mDodge(s,p,r?.35:.25);
    const L=looseIntel(),mates=fleet(r).filter(x=>!x.huge&&!x.intel),T=L.slice().sort((a,b)=>near(a,s)-near(b,s))[0];if(T&&mates.slice().sort((a,b)=>near(a,T)-near(b,T)).indexOf(s)<2)return mLook(s,p,m,q=>{const g=polyGap(corners(q,B(s)),tokPoly(T));return g<=RANGE?13:-(g-RANGE)/11});
    const C=enemiesOf(s).filter(e=>e.intel).sort((a,b)=>near(a,s)-near(b,s)+(r?0:(toEdge(0,a)-toEdge(0,b))*.5))[0];if(!C)return enemiesOf(s).length?0:-Math.abs(toEdge(1,p)-300)/40;if(r)return mHunt(s,p,C,1.6);const e=soon(C);return mHunt(s,p,C,1.7)+(baseDist(p,B(s),e,B(C))<=RANGE?4:0)},
  hugeGoal(s,p){if(s.intel)return runTo(s,p,1);const C=fleet(1).filter(e=>e.intel).sort((a,b)=>near(a,s)-near(b,s))[0];return bigSafe(s,p,4)-(C?Math.max(0,near(p,soon(C))-260)/40:0)},
  worth:(s,d)=>d.intel?1.8+d.intel*.3:d.huge?1.3:1});
MACT('M_salvage','Take the data','Pick up 1 data token at range 1.',{when:'c2a',list(s){const l=looseIntel().filter(t=>gapH(s,tokPoly(t))<=RANGE);return l.length?l.map((t,i)=>({k:t.id,l:'Take the data'+(l.length>1?' '+(i+1):''),p:t,b:40})):null},ai:()=>0,
  go(s,c,k){dropTok(tokById(c.k));s.intel=(s.intel||0)+1;lg(s.side,`${sname(s)} picks up a data token.`);k()}});
const askShipName=(side,l,fn)=>ask(side,'which','Which ship joins?','It was kept back.',l.map(s=>({k:s.id,l:s.name})).concat([{k:'-',l:'Nobody this round'}]),a=>fn(a==='-'?null:ship(a)));

// c2b: two tables at once. Table A is the left one on the map, table B the right one
const tabZ=n=>mz(n?[MAT+SEAMW,0,MATX,MAT]:[0,0,MAT,MAT]),onTab=(s,n)=>inZone([V(s.x,s.y)],tabZ(n)),jmp=n=>toksOf('jump').find(t=>t.n==='AB'[n]);
const tokBox=(t,r)=>{const z=around(t,r+SAT_R+85),o=tabZ(onTab(t,1)?1:0);return [Math.max(z[0],o[0]),Math.max(z[1],o[1]),Math.min(z[2],o[2]),Math.min(z[3],o[3])]};
// a ship leaves one point and comes out at the other; its locks and all locks on it are gone
function mJump(s,t,k){const old={x:s.x,y:s.y,h:s.h};s.x=s.y=-400;mShip(s,{key:'reinforce',zones:[tokBox(t,RANGE)],text:`Within range 1 of jump point ${t.n}.`,why:(p,P)=>near1(P,t)?'':'Too far from the jump point',ai:p=>-(enemiesOf(Object.assign({},s,p)).reduce((a,e)=>a+threatTo(e,e,s,p),0))*9-Math.max(0,120-Math.min(...[0,1].map(i=>{const z=tabZ(onTab(t,1)?1:0);return Math.min(p.x-z[0],z[2]-p.x,p.y-z[1],z[3]-p.y)})))/3},p=>{
  if(!p)Object.assign(s,old);else{s.tl=s.tl2=null;for(const o of G.ships){if(o.tl===s.id){o.tl=o.tl2;o.tl2=null}else if(o.tl2===s.id)o.tl2=null}mark('jump');lg(s.side,`${sname(s)} jumps to table ${t.n}.`)}G.phase='combat';k(!!p)},'Stay here')}
MSN.c2b=CMS({edges:[[],[]],tables:2,n:'Prisoner Run',d:'Two battles at once: a prison convoy on one table, the way out on the other.',facs:[2,0],init:1,roles:['Guard the prison convoy','Free the prisoners'],start:r=>`You fly on both tables. Table A is the ${msTop()?'right':'left'} one.`,
  win:['Destroy ships with 3 prisoners in all, or clear table A of enemies.','Bring 3 prisoners to table A.'],
  how:['Two tables: only the jump points A and B connect them, at the start of combat.','Rescuers at range 1 of the cruiser may free a prisoner instead of shooting. Its shields help it.','3 prisoners on table A at the end of a round win. If no rescuer is left there, all is lost.'],
  squads(){return this.draw({})},draw(){const c=cruiser(10),a=xSquad(1,30,{max:2},[c]),n=100-squadCost(a);return [[c].concat(a,xSquad(2,n,{min:2,max:6},[c].concat(a))),mSq(0,150,{min:4,max:9})]},
  setup(k){const M=G.ms;M.freed=0;M.dead3=0;for(const s of G.ships)s.pris=0;const E=smalls(1),own=ownShips(),ally=allyShips(),raid=[],esc=[],conv=[],rear=[],bt=n=>{const z=tabZ(n);return [z[0]+40,z[1]+40,z[2]-40,z[3]-40]};
    const rocks=n=>nx=>{let q=0;const have=G.rocks.length;mRocks(6,()=>1,(P,E)=>!rockGapOK(P,2*RANGE)?'Too close to another obstacle':!rockRoom(5-(G.rocks.length-have),P,2*RANGE,bt(n))?'No room would be left for the others':'',nx,{deb:i=>i>2,zones:[tabZ(n)],text:`On table ${'AB'[n]}, beyond range 2 of the other obstacles.`})};
    const point=n=>nx=>mPut(F1(),{kind:'tok',tok:{k:'jump',r:SAT_R,n:'AB'[n]},key:'token',what:'jump point '+'AB'[n],zones:[tabZ(n)],title:`Place jump point ${'AB'[n]}`,text:`Anywhere on table ${'AB'[n]}, not touching an obstacle.`,why:(p,P)=>!rockGapOK(P,0)?'It touches an obstacle':'',ai:p=>{const z=tabZ(n);return -near(p,{x:(z[0]+z[2])/2,y:(z[1]+z[3])/2})/(n?5:4)}},p=>{const z=tabZ(n);p=p||{x:(z[0]+z[2])/2,y:(z[1]+z[3])/2};addTok({k:'jump',r:SAT_R,n:'AB'[n],x:p.x,y:p.y});nx()});
    const all=(l,t,S,nx)=>mShipsIn(l,Object.assign({zones:[tabZ(t)],hs:p=>{const z=tabZ(t),c={x:(z[0]+z[2])/2,y:(z[1]+z[3])/2};return [Math.atan2(c.y-p.y,c.x-p.x)]}},S),tabZ(t),nx),farOf=r=>(p,P)=>fleet(r).some(o=>!o.flags.unplaced&&gapH(o,P)<=3*RANGE)?'Too close to an enemy':'';
    mSteps([prevWon,rocks(0),rocks(1),point(0),point(1),
      // the rescuers divide: at least 2 on table A
      nx=>{if(!isHuman(F1())){const l=E.slice().sort((a,b)=>a.cost-b.cost);let c=0;for(const s of l)if(esc.length<2||c+s.cost<=60&&l.length-esc.length>2){esc.push(s);c+=s.cost}raid.push(...E.filter(s=>!esc.includes(s)));return nx()}
        const more=()=>{const l=E.filter(s=>!esc.includes(s));if(l.length<2){raid.push(...l);return nx()}/* somebody has to raid, else the battle is lost at once */askNames(F1(),'split',`Who holds table A? ${esc.length} so far`,'They wait at the way out: at least 2 ships. All others raid the convoy on table B.',l,esc.length>1?'Done, the others raid':null,s=>{if(!s){raid.push(...l);return nx()}esc.push(s);more()},true)};more()},
      // the convoy: the cruiser, up to 1 own ship, every friend that came through the first battle. At least 1 ship stays behind
      nx=>{conv.push(...ally);const done=s=>{if(s)conv.push(s);rear.push(...own.filter(o=>o!==s));if(!rear.length)rear.push(conv.pop());nx()};if(own.length<2)return done(null);if(!isHuman(F0()))return done(own.slice().sort((a,b)=>b.cost-a.cost)[0]);askNames(F0(),'split','Which ship flies with the cruiser?','Only 1 of your own ships. The others guard table A.',own,'Nobody',done)},
      nx=>mShip(TR(),{zones:[tokBox(jmp(1),3*RANGE)],hs:()=>[0,1,2,3,4,5].map(i=>i*Math.PI/3),text:'At range 1-3 of jump point B, on table B.',why:(p,P)=>offP(P)?'Off the table':polyGap(P,tokPoly(jmp(1)))>3*RANGE?'Too far from jump point B':'',whole:1,ai:p=>(bigStay(TR(),p,5)?20:0)-Math.abs(near(p,jmp(1))-170)/12},()=>nx()),
      nx=>all(conv,1,{text:'At range 1-3 of jump point B, on table B.',why:(p,P)=>polyGap(P,tokPoly(jmp(1)))>3*RANGE?'Too far from jump point B':'',ai:p=>-near(p,mid(TR()))/9},nx),
      nx=>{TR().pris=5;onlyShip(TR());if(M.prev===0){TR().sh+=3;TR().over=mateOf(TR()).over=3;showBody(TR());lg(F0(),'The cruiser starts with 3 more shields.')}nx()},
      nx=>all(esc,0,{text:'At range 1-3 of jump point A, on table A.',why:(p,P)=>polyGap(P,tokPoly(jmp(0)))>3*RANGE?'Too far from jump point A':'',ai:p=>-near(p,jmp(0))/9},nx),
      nx=>all(raid,1,{text:'On table B, beyond range 3 of every enemy.',why:farOf(0),ai:p=>-near(p,mid(TR()))/9},nx),
      nx=>all(rear,0,{text:'On table A, beyond range 3 of every enemy.',why:farOf(1),ai:p=>-near(p,jmp(0))/9},nx)],k)},
  aboard:s=>s.pris||0,carried(){return fleet(1).reduce((a,s)=>a+(s.pris||0),0)},
  // start of combat: the rescuers have initiative, so they jump first
  cbt(k){const M=G.ms,out=fleet(1).filter(s=>onTab(s,1)&&near1(corners(s,B(s)),jmp(1)));
    mSeq(out,(s,nx)=>mAskJump(s,0,()=>s.pris>0||!TR().alive||this.carried()>=3||!TR().pris,nx),()=>{const A=jmp(0),blocked=()=>fleet(1).some(s=>onTab(s,0)&&polyGap(corners(s,B(s)),tokPoly(A))<=2*RANGE),l=fleet(0).filter(s=>!s.huge&&onTab(s,0)&&near1(corners(s,B(s)),A));
      mSeq(l,(s,nx)=>blocked()?nx():mAskJump(s,1,()=>fleet(0).filter(x=>onTab(x,0)).length>1&&fleet(1).filter(x=>onTab(x,1)).length>fleet(0).filter(x=>!x.huge&&onTab(x,1)).length,nx),k)})},
  instead(s){const t=TR();return s.side===F1()&&!s.huge&&t.alive&&t.pris>0&&sameTable(s,t)&&gapH(t,corners(s,B(s)))<=RANGE?[t.id]:[]},
  word:'Free',wordFor:'a prisoner',wordHint:'Free a prisoner, or shoot',
  doInstead(s,id,k){const t=TR();if(mTry(s,'tries to free a prisoner',s.base==='L'?3:2,t.sh)){t.pris--;s.pris=(s.pris||0)+1;fx('token',{id:s.id,k2:'focus'});lg(s.side,`Prisoners free: ${this.carried()}. Still on the cruiser: ${t.pris}.`)}k()},
  lost(s){const M=G.ms;if(s===TR()){M.cr=offBoard(s,80)||offBoard(sternOf(s),80)?'off':'gone';M.with=s.pris;s.pris=0}else if(s.side===F1()&&s.pris){M.dead3+=s.pris;lg(F0(),`${pl(s.pris,'prisoner')} lost with ${sname(s)}: ${M.dead3} of 3.`);s.pris=0}},
  check(){const M=G.ms;if(M.cr==='off')return mWin(1,'the cruiser fled.');if(M.cr&&M.with>=3)return mWin(0,'the cruiser went down with the prisoners.');if(M.dead3>=3)return mWin(0,'the freed prisoners are lost again.');if(!crew(1).length)return mWin(0,'no rescuer is left.');
    // the sheet names no winner when three prisoners are out of reach (ours): the cruiser is gone, or nobody is left on its table, and there is no way back to it
    const A=fleet(1).filter(s=>onTab(s,0)).reduce((a,s)=>a+(s.pris||0),0);return M.cr&&this.carried()<3||A<3&&!smalls(1).some(s=>inPlay(s)&&onTab(s,1))?mWin(0,'three prisoners can no longer be freed.'):false},
  endStart(k){const A=fleet(1).filter(s=>onTab(s,0));if(A.reduce((a,s)=>a+(s.pris||0),0)>=3)mWin(1,'three prisoners are safe on table A.');else if(!A.length)mWin(0,'no rescuer is left on table A.');k()},
  line(r){const M=G.ms,A=fleet(1).filter(s=>onTab(s,0)),n=A.reduce((a,s)=>a+(s.pris||0),0);return r?`Free prisoners at the cruiser, bring 3 to table A: ${n} there, ${this.carried()-n} on the way, ${TR().pris} aboard.`:`Destroy ships with 3 prisoners (${M.dead3} so far), or the last ${pl(A.length,'enemy').replace('enemys','enemies')} on table A.`},
  marks:s=>s.pris?pl(s.pris,'prisoner'):'',
  goal(s,p,m){const M=G.ms,t=TR();if(s.side===F1()){if(!onTab(s,1))return s.pris?mDodge(s,p,.6):0;const need=t.alive&&t.pris>0&&this.carried()<3;if(s.pris&&(s.pris>1||!need||remaining(s)<4)||!need){const j=jmp(1);return mLook(s,p,m,q=>{const g=polyGap(corners(q,B(s)),tokPoly(j));return g<=RANGE?16:-(g-RANGE)/10})}
      const f=foreOf(t),q=hugeAt(f,{s:1,t:'S',d:0,hg:1},65);return mLook(s,p,m,z=>{const g=bigGap(t,corners(z,B(s)),q);return g<=RANGE?(g>4?14:6):-(g-RANGE)/12})}
    const C=enemiesOf(s).filter(e=>e.pris).sort((a,b)=>near(a,s)-near(b,s))[0];if(C)return mHunt(s,p,C,1.7);return onTab(s,1)?mGuard(s,p,t,300):0},
  hugeGoal:(s,p)=>bigSafe(s,p,5),
  // shields first: every one of them is a defence die for the prison
  rather:s=>TR().sh>2&&weaponsFor(s).some(w=>w.targets.some(t=>foreOf(ship(t.id))===TR())),worth(s,d){const t=TR();return d.huge?t.sh?2:t.pris>2?remaining(t)<5?.05:.4:1.2:d.pris?1.8+d.pris*.4:1}});
const askNames=(side,key,title,text,l,none,fn,pri)=>ask(side,key,title,text,l.map(s=>({k:s.id,l:s.name})).concat(none?[Object.assign({k:'-',l:none},pri?{pri:1}:{})]:[]),a=>fn(a==='-'?null:ship(a)));
function mAskJump(s,n,ai,k){const t=jmp(n);if(!isHuman(s.side))return ai()?mJump(s,t,()=>k()):k();ask(s.side,'jump',`${s.name}: jump to table ${t.n}?`,'It loses every target lock and comes out at range 1 of the jump point.',[{k:'y',l:'Jump to table '+t.n},{k:'n',l:'Stay here'}],a=>a==='y'?mJump(s,t,()=>k()):(G.phase='combat',k()))}

// c3: the last battle, both sides call ships from their reserve
MSN.c3=CMS({size:[6,3],n:'Last Stand',d:'Everything the outlaws have left against everybody who is after them.',facs:[2,1],pick1:[1,0],roles:['Outlaws with the cruiser','Hunt them down'],
  win:['Destroy every enemy ship.','Destroy every enemy ship.'],
  how:['After every round each side may bring 1 ship from its reserve to its jump point, 3 in all.','An enemy at range 1-2 of the jump point blocks it.','The cruiser at range 1-3 of a jump point may move it by range 1: an action.'],
  squads(){return this.draw({})},draw(){const f=G.fac&&G.ms?G.fac[F1()]:1,c=cruiser(20),a=xSquad(1-f,50,{max:3},[c]),n=150-squadCost(a),b=xSquad(2,n,{min:2,max:8},[c].concat(a)),e=mSq(f,200,{min:4,max:12});if(G.ms)G.ms.res=[xSquad(2,50,{max:4},[c].concat(a,b)),xSquad(f,50,{max:4},e)];return [[c].concat(a,b),e]},
  setup(k){const M=G.ms;if(M.cp)M.res=M.cp.res;M.used=[0,0];const own=(P,E)=>E.own<=2*RANGE?'Too close to a player edge':'';let first=null;const kinds=[0,1].map(()=>[0,0,0,1,1,1]);
    const rock=(i,nx)=>{const pair=i>>1,r=pair%2,side=sideOf(r),two=i%2,o=rockShape(),deb=kinds[r].splice(two?kinds[r].length-1:0,1)[0];if(deb)o.deb=1;o.rid=G.rocks.length+1;const old=G.rocks.filter(q=>!two||q!==first),bx=[90,2*RANGE+90,MATX-90,MAT-2*RANGE-90];
      mPut(side,{kind:'rock',rock:o,key:'rock',what:rockName(o),title:`Place ${rockName(o)} ${i+1} of 12`,text:two?'Within range 1 of the one before it, beyond range 2 of all others.':'Beyond range 2 of both player edges and of all other obstacles.',noise:90,zones:[mz([0,2*RANGE,MW(),MD()-2*RANGE])],spots:null,
        also:two?Array.from({length:24},(_,j)=>({x:first.x+Math.cos(j*Math.PI/12)*(first.r+o.r+12),y:first.y+Math.sin(j*Math.PI/12)*(first.r+o.r+12),h:o.rot})):null,
        why:(p,P)=>own(P,edgeGap(P))||(old.some(q=>polyGap(P,rockPoly(q))<=2*RANGE)?'Too close to another pair':'')||(two?polyGap(P,rockPoly(first))>RANGE?'Must be within range 1 of the one before':polyOverlap(P,rockPoly(first))?'On top of the one before':'':!roomFor(5-pair,85,2*RANGE,q=>polyPointDist(q,P)>85+2*RANGE+80&&old.every(x=>polyPointDist(q,rockPoly(x))>85+2*RANGE),bx)?'No room would be left for the others':''),
        ai:p=>two?-near(p,first)/3:0},p=>{if(p){Object.assign(o,{x:p.x,y:p.y,rot:p.h});G.rocks.push(o);if(!two)first=o}else if(!two)first=null;if(!two&&!first)return rockSkip(nx);nx()})};let skip=0;const rockSkip=nx=>{skip=1;nx()};
    const point=n=>nx=>mPut(sideOf(n),{kind:'tok',tok:{k:'jump',r:SAT_R,n:'AB'[n]},key:'token',what:'jump point',title:`Place jump point ${'AB'[n]}`,text:`Beyond range 3 of your edge${n?' and of jump point A':''}.`,lockH:1,hs:()=>[0],
      why:(p,P)=>edgeGap(P)[n]<=3*RANGE?'Too close to your edge':n&&jmp(0)&&polyGap(P,tokPoly(jmp(0)))<=3*RANGE?'Too close to jump point A':'',ai:p=>-Math.abs(toEdge(n,p)-470)/6-Math.min(...[um(p).x,MW()-um(p).x].map(x=>Math.abs(x-300)))/12},p=>{p=p||mp({x:n?MW()-60:60,y:MD()/2});addTok({k:'jump',r:SAT_R,n:'AB'[n],x:p.x,y:p.y,trk:0,own:n});nx()});
    mSteps([prevWon,nx=>mSeq([...Array(12).keys()],(i,n2)=>{if(skip){skip=0;if(i%2)return n2()}rock(i,n2)},nx),point(0),point(1),
      nx=>mSeq(smalls(0).concat(smalls(1)).sort((a,b)=>psOf(a)-psOf(b)||iRank(a)-iRank(b)),(s,n2)=>{const r=roleOf(s.side),i=smalls(r).indexOf(s);mShip(s,{zones:[band(r,2)],hs:()=>[ahead(r)],text:'Within range 2 of your edge.',ai:p=>spreadX(i+(r?0:1))(p)},p=>p?n2():squeeze(s,band(r,2),n2))},nx),
      nx=>mShip(TR(),{whole:1,zones:[band(0,3)],hs:()=>[ahead(0),ahead(0)+.5,ahead(0)-.5,ahead(0)+Math.PI/2,ahead(0)-Math.PI/2],text:'Within range 3 of your edge.',ai:p=>-Math.abs(um(p).x-MW()/2)/12-um(p).y/30+(Math.abs(normA(p.h-ahead(0)))<.6?6:0)},()=>nx()),
      // the loser of the battle before strikes one ship from the reserve
      nx=>{const r=1-M.prev,l=M.res[r].filter(e=>!e.basic);if(!l.length)return nx();const out=e=>{M.res[r]=M.res[r].filter(x=>x!==e);mark('strike');lg(sideOf(r),`${sideName(sideOf(r))} lost before: ${PILOTS[e.p].n} leaves the reserve.`);nx()};
        if(!isHuman(sideOf(r)))return out(l.slice().sort((a,b)=>pilotCost(a)-pilotCost(b))[0]);ask(sideOf(r),'strike','You lost before: strike 1 ship','It leaves your reserve.',l.map((e,i)=>({k:''+i,l:eName(e)})),a=>out(l[+a]))}],k)},
  open(r){const t=jmp(r);return calls(r)<3&&!fleet(1-r).some(s=>gapH(s,tokPoly(t))<=2*RANGE)&&G.ms.res[r].length>0},
  endEnd(k){if(checkWin())return k();mSeq([0,1],(r,nx)=>{if(!this.open(r))return nx();const M=G.ms,side=sideOf(r),t=jmp(r),L=M.res[r],call=e=>{if(!e){G.phase='end';return nx()}mCall(side,e,{zones:[around(t,RANGE+SAT_R+85)],text:`Within range 1 of jump point ${t.n}.`,why:(p,P)=>near1(P,t)?'':'Too far from the jump point',hs:()=>[ahead(r)]},'No ship this round',s=>{if(s){t.trk=(t.trk||0)+1;if(!e.basic)M.res[r]=L.filter(x=>x!==e);lg(side,`Jump point ${t.n} was used ${t.trk} of 3 times.`)}G.phase='end';nx()})};
      if(!isHuman(side))return call(eBest(L));ask(side,'backup','Call a ship from the reserve?',`${3-(t.trk||0)} calls left. It comes out at jump point ${t.n}.`,L.map((e,i)=>({k:''+i,l:eName(e)})).concat([{k:'-',l:'Nobody this round'}]),a=>call(a==='-'?null:L[+a]))},k)},
  check(){const a=crew(0).length,b=crew(1).length;return a&&b?false:a?mWin(0,'every enemy ship is destroyed.'):b?mWin(1,'every enemy ship is destroyed.'):mDraw('nobody is left.')},
  line(r){return `Destroy every enemy ship: ${crew(1-r).filter(s=>!s.aft).length} left. Jump point ${'AB'[r]}: ${calls(r)} of 3 calls${this.open(r)?'':calls(r)>2?'':G.ms.res[r].length?', blocked by an enemy':', reserve empty'}.`},
  marks:s=>'',goal:(s,p)=>s.side===F1()&&TR().alive?hitBig(s,p,TR(),.4):0,hugeGoal:(s,p)=>bigSafe(s,p,3)});
const calls=r=>(jmp(r)||{}).trk||0;
MACT('M_reroute','Move a jump point','A jump point at range 1-3 moves by up to range 1.',{when:'c3',list(s){if(s.type!=='trader')return null;const l=toksOf('jump').filter(t=>gapH(s,tokPoly(t))<=3*RANGE);return l.length?l.map(t=>({k:t.id,l:'Move jump point '+t.n,p:t,b:40})):null},
  ai(s,l){const i=l.findIndex(o=>{const t=tokById(o.k);return t.n==='A'&&calls(0)<3&&G.ms.res[0].length&&!MSN.c3.open(0)});return i<0?null:i},
  go(s,c,k){const t=tokById(c.k),P0=tokPoly(t),foe=t.n==='A'?1:0;mPut(s.side,{kind:'tok',tok:t,key:'token',what:'jump point '+t.n,title:`Move jump point ${t.n}`,text:'Within range 1 of where it lies.',lockH:1,hs:()=>[0],zones:[around(t,RANGE+3*SAT_R)],also:[{x:t.x,y:t.y,h:0}],noise:0,why:(p,P)=>polyGap(P,P0)>RANGE?'Too far':'',ai:p=>Math.min(400,...fleet(foe).map(o=>near(o,p)))},p=>{if(p){t.x=p.x;t.y=p.y;mark('reroute');lg(s.side,`${sname(s)} moves jump point ${t.n}.`)}G.phase='activate';k()})}});
