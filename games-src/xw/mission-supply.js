// ---------- the campaign of the supply line (box x5): three printed missions around one transport (facts: content/missions.json h1 to h3; the campaign sheet: campaigns.js) ----------
const OX=()=>bigs(0,'oxen')[0],cornerP=c=>mp({x:c[1]==='l'?0:MW(),y:c[0]==='b'?0:MD(),h:0}),dotP=p=>[V(p.x-.5,p.y-.5),V(p.x+.5,p.y-.5),V(p.x+.5,p.y+.5),V(p.x-.5,p.y+.5)];
// the transport with its refit is free, its other cards count
function oxSquad(n){const x=bigFit('oxcrew',['m_retro'],rnd(13));return [x.e].concat(mSq(0,n-x.cost,{min:2,max:6,ok:P=>!x.e.u.some(u=>UPGRADES[u].uniq&&uname(UPGRADES[u])===uname(P))}))}
// a campaign may leave lasting damage on the transport
function cpDamage(s,k){mSeq(G.ms.cp&&G.ms.cp.dmg||[],(c,nx)=>{const x={c,up:true,r:0};s.dmg.push(x);lg(s.side,`${sname(s)} starts with old damage: ${DAMAGE[c].n}.`);critNow(s,x,true,nx)},()=>{showBody(s);k()})}
// new ships for the hunters: the cheapest of the class for each lost ship of pilot skill 4 or more, not for one that left the mat or was crushed. The other side names the corner
function mNewHunters(k){const l=(G.ms.dead||[]).filter(x=>x.side===F1()&&x.r===G.round&&!x.off&&!ship(x.id).crushed&&PILOTS[ship(x.id).pilot].ps>=4&&!ship(x.id).huge).map(x=>cheapest(ship(x.id).type));G.ms.dead=[];mReinforce(F1(),l,(p,i,fn)=>mCorner(F0(),2,`Where may the new ${PILOTS[p].n} start?`,z=>fn([z])),k,{ai:p=>-near(p,OX())/6})}
const oxCheck=()=>inPlay(OX())||OX().fled?false:mWin(1,'the transport is destroyed.');
// spread n tokens over ships of role 0: f(ship) gives one
function mDeal(n,word,l,f,score,k){let i=0;const nx=()=>{const L=l().filter(s=>s.alive);if(i>=n||!L.length)return flushStress(k);i++;mWhich(F1(),'deal',`Who gets ${word} ${i} of ${n}?`,'One ship may get several.',L,null,x=>x.slice().sort((a,b)=>score(b)-score(a))[0],s=>{f(s);nx()})};nx()}

// h1: six mines, each with its own trick
const MINES=[['✸','crits','Each hit or crit on 3, 2 or 1 dice is a critical damage to the transport'],['✹','damage','Each hit or crit on 6, 4 or 2 dice is a damage to the transport'],['!','stress','5, 3 or 1 stress tokens for the escort'],['↓','push','The transport flies 3, 2 or 1 backward'],['ϟ','ions','3, 2 or 1 ion tokens'],['▣','rupture','3, 2 or 1 facedown damage cards of the transport are turned over']];
const PACK=[[0,0],[.5,1/3],[1,0],[0,2/3],[.5,1],[1,2/3]];// six mines fit only like this or nearly so
MSN.h1={out:()=>cornerP('tr'),edges:[[],[1,'r']],box:'x5',camp:'H',huge:1,n:'Through the Minefield',d:'A transport and its escort start in one corner. The far corner is the way out, six mines lie between.',facs:[0,1],init:0,win:['Bring the transport out at the far corner.','Destroy the transport.'],
  how:['More ships at range 1 take over a mine. Pilot skill 5 or more counts twice, the transport not at all.','After every round the enemy may set off one of their mines within range 3 of the transport. The closer, the worse.','Hunters of skill 4 or more are replaced when shot down, not when crushed.'],
  squads:()=>[oxSquad(125),mSq(1,100,{min:2})],
  setup(k){const a=2*RANGE+SAT_R+.6,w=MATX-2*a,flip=rnd(8),P6=PACK.map(([x,y])=>{if(flip&1)x=1-x;if(flip&2)y=1-y;if(flip&4)[x,y]=[y,x];return {x:a+x*w,y:a+y*w,h:0}});
    const lay=nx=>{G.toks=G.toks.filter(t=>t.k!=='mine');mSeq([0,1,2,3,4,5],(i,n2)=>mPut(F1(),{kind:'tok',tok:{k:'mine',r:SAT_R,fx:i,own:1},key:'token',what:'mine',lockH:1,hs:()=>[0],title:`Place mine ${i+1} of 6: ${MINES[i][1]}`,text:MINES[i][2]+', at range 1, 2 or 3. Not within range 2 of an edge or another mine.',also:P6,noise:0,
        why:(p,P)=>edgeGap(P).min<=2*RANGE?'Too close to an edge':toksOf('mine').some(t=>polyGap(P,tokPoly(t))<=2*RANGE)?'Too close to another mine':'',ai:p=>-Math.min(...P6.map((q,j)=>near(p,q)+(toksOf('mine').some(t=>near(t,q)<60)?400:0)+(j===(i*5+flip)%6?-30:0)))},p=>{if(p)addTok({k:'mine',r:SAT_R,fx:i,own:1,x:p.x,y:p.y});n2()}),
      ()=>{if(toksOf('mine').length===6)return nx();lg(F1(),'The mines lie too wide apart for six. They are placed again.');lay(nx)})};
    mSteps([lay,nx=>mShips(smalls(1),{zones:[band(1,1),sideBand('r',1)],text:'Within range 1 of one of your two edges.',per:(s,n)=>({ai:p=>-Math.abs(near(um(p),{x:n%2?MW():MW()/2,y:n%2?MD()/2:MD()}))/9})},nx),
      nx=>mShip(OX(),{zones:[cornerZ('bl',3)],whole:1,hs:()=>[mp({x:0,y:0,h:Math.PI/4}).h,ahead(0),mp({x:0,y:0,h:0}).h],text:'Within range 3 of your corner.',ai:p=>near(um(p),{x:0,y:0})/9},()=>nx()),
      nx=>mShips(smalls(0),{zones:[cornerZ('bl',3)],hs:()=>[mp({x:0,y:0,h:Math.PI/4}).h],text:'Within range 3 of your corner.',per:()=>({ai:p=>near(um(p),{x:0,y:0})/9})},nx)],k)},
  ready(k){cpDamage(OX(),k)},
  exit(s,p,q){return s.type==='oxen'&&restGap(p,q,dotP(cornerP('tr')))<=2*RANGE},flee(){mWin(0,'the transport got through.')},check:oxCheck,
  worthOf(t,g){const n=4-g,L=fleet(0).filter(s=>!s.huge),dn=OX().dmg.filter(x=>!x.up).length;return [n*.8,n*1,Math.min([0,1,3,5][n],L.length)*.6,n*1.1,n*.8,Math.min(n,dn)*1.6][t.fx]},
  endStart(k){const o=OX();for(const t of toksOf('mine')){const [a,b]=[0,1].map(r=>fleet(r).filter(s=>!s.huge&&tokGap(s,t)<=RANGE).reduce((n,s)=>n+(PILOTS[s.pilot].ps>=5?2:1),0));if(a!==b&&t.own!==(a>b?0:1)){t.own=a>b?0:1;mark('mineown');lg(sideOf(t.own),`${sideName(sideOf(t.own))} takes over a mine.`)}}
    const rg=t=>rangeOf(bigGap(o,tokPoly(t))),l=o.alive?toksOf('mine').filter(t=>t.own===1&&rg(t)<=3):[];if(!l.length)return k();
    const go=t=>{if(!t)return k();const g=rg(t);dropTok(t);mark('minefire');fx('blast',{x:t.x,y:t.y});lg(F1(),`${sideName(F1())} sets off a mine at range ${g}: ${MINES[t.fx][1]}.`);this.boom(t.fx,g,k)};
    if(isHuman(F1()))return ask(F1(),'mine','Set off a mine?','One each round. The closer to the transport, the worse.',l.map(t=>({k:t.id,l:`${MINES[t.fx][0]} ${MINES[t.fx][1]}, range ${rg(t)}`,p:t,b:40})).concat([{k:'-',l:'Not now'}]),a=>go(a==='-'?null:tokById(a)));
    const best=l.sort((a,b)=>this.worthOf(b,rg(b))-this.worthOf(a,rg(a)))[0],late=near(o,cornerP('tr'))<480;go(this.worthOf(best,rg(best))>(late?.5:1.5)?best:null)},
  boom(f,g,k){const o=OX(),n=4-g,roll=(m)=>{const d=rollN(ATK_FACES,m);lg(F1(),`The mine rolls ${diceText(d)}.`);return cnt(d,'hit')+cnt(d,'crit')};
    if(f===0)return dealDamage(o,0,roll(n),null,k);if(f===1)return dealDamage(o,roll(2*n),0,null,k);
    if(f===2)return mDeal([0,1,3,5][n],'stress token',()=>fleet(0).filter(s=>!s.huge),s=>addStress(s),s=>primary(s)-s.stress*3,k);
    if(f===3)return hugeBack(o,n,k);if(f===4)return mDeal(n,'ion token',()=>fleet(0),s=>giveIon(s,1),s=>s.huge?-1:primary(s)-(s.ion>=(s.base==='L'?2:1)?9:0)+(s.base==='L'&&s.ion?3:0),k);
    const l=shuffle(o.dmg.filter(x=>!x.up)).slice(0,n);mSeq(l,(x,nx)=>{if(!o.alive)return nx();x.up=true;x.r=G.round;lg(F1(),`${DAMAGE[x.c].n} breaks open: ${DAMAGE[x.c].t}`);critNow(o,x,true,()=>{destroyCheck(o,null);nx()})},()=>{showBody(o);k()})},
  endEnd:mNewHunters,
  line:r=>{const m=toksOf('mine'),o=m.filter(t=>t.own===0).length;return r?`Destroy the transport. Your mines: ${m.length-o}.`:`Fly the transport out at the far corner. Mines left: ${m.length}, yours: ${o}.`},
  hugeGoal:(s,p)=>-bigRun(s,p,x=>near(x,cornerP('tr')))/9,
  goal(s,p){const o=OX();if(!o.alive)return 0;if(s.side===F1())return hitBig(s,p,o,1.6);const M=toksOf('mine').filter(t=>t.own===1&&near(t,o)<420);return mGuard(s,p,o,280)+(M.length?2-Math.min(...M.map(t=>Math.max(0,near(t,p)-100)))/60:0)},worth:(s,d)=>d.huge?2.2:1};

// h2: eight rounds under fire while four groups arrive
function h2Squad(ban){const used=new Set(ban||[]),out=[];const add=(tag,lo,hi)=>{const l=mSq(1,hi,{ok:P=>!P.uniq||!used.has(uname(P)),upOk:U=>!U.uniq||U.slot==='T'&&!used.has(uname(U)),test:q=>squadCost(q)>=lo});for(const e of l){const P=PILOTS[e.p];if(P.uniq)used.add(uname(P));for(const u of e.u)if(UPGRADES[u].uniq)used.add(uname(UPGRADES[u]));out.push(Object.assign(e,{tag}))}return squadCost(l)};
  const c=add('A',45,50)+add('C',45,50)+add('B',25,29)+add('D',25,29);add('start',12,Math.min(50,200-c));return out}
const GROUPS=[['A',2],['B',4],['C',6],['D',7]];
MSN.h2={box:'x5',camp:'H',huge:1,n:'Run the Blockade',d:'The transport must live through eight rounds. New hunters arrive every other round, and big guns fire from the sides.',facs:[0,1],init:0,win:['Keep the transport alive for 8 rounds.','Destroy the transport.'],
  how:['Groups A, B, C and D arrive after rounds 2, 4, 6 and 7, each at its marker.','The enemy may aim 3 heavy salvos, you 2 ion blasts. They strike everybody in their arc within range 2 after the next flight.','The transport must stay on the mat.'],
  squads:()=>[oxSquad(140),h2Squad()],
  setup(k){const M=G.ms,L=['A','B','C','D'];M.laser=3;M.ionb=2;for(const s of smalls(1))if(s.tag!=='start')holdBack(s);const spot={A:[MW()-21,430],B:[21,520],C:[MW()-21,680],D:[21,760]};
    mSteps([nx=>mShip(OX(),{hs:()=>[ahead(0)],lockH:1,text:'Its stern lies flush at your edge.',why:(p,P)=>edgeGap(P)[0]>6?'Its stern must touch your edge':'',also:[0,1,2,3,4,5,6,7,8].map(i=>mp({x:60+(MW()-120)*i/8,y:HGAP+41,h:Math.PI/2})),ai:p=>-Math.abs(um(p).x-MW()/2)/9},()=>nx()),
      nx=>mShips(smalls(1),{zones:[mz([0,MD()-3*RANGE,MW(),MD()-2*RANGE])],hs:()=>[ahead(1)],text:'At range 3 of your edge.',per:(s,n)=>({ai:spreadX(n)})},nx),
      nx=>mSeq(L,(n,n2)=>mPut(F1(),{kind:'tok',tok:{k:'scope',sq:40,n},key:'token',what:'marker '+n,lockH:1,hs:()=>[0],title:`Place marker ${n}`,text:`Group ${n} arrives here after round ${GROUPS.find(g=>g[0]===n)[1]}. Flat at an edge, not at range 1 of another marker or the transport.`,also:[0,1,2,3,4,5,6,7].flatMap(i=>{const v=40+(MAT-80)*i/7;return [{x:21,y:v},{x:MATX-21,y:v},{x:v,y:21},{x:v,y:MAT-21}]}).concat([mp({x:spot[n][0],y:spot[n][1]})]),
        why:(p,P)=>edgeGap(P).min>6?'It must lie flat at an edge':toksOf('scope').some(t=>polyGap(P,tokPoly(t))<=RANGE)?'Too close to another marker':bigGap(OX(),P)<=RANGE?'Too close to the transport':'',ai:p=>-near(um(p),{x:spot[n][0],y:spot[n][1]})/3},p=>{if(p)addTok({k:'scope',sq:40,n,x:p.x,y:p.y});n2()}),nx),
      nx=>mShips(smalls(0),{zones:[band(0,2)],hs:()=>[ahead(0)],per:(s,n)=>({ai:spreadX(n+1)})},nx)],k)},
  ready(k){cpDamage(OX(),k)},
  salvo(r,k){const M=G.ms,key=r?'laser':'ionb',side=sideOf(r);if(!M[key]||G.round>=8)return k();const word=r?'heavy salvo':'ion blast',next=o=>o.huge?foreOf(o).alive?hugeAt(foreOf(o),{s:2,t:'S',d:0,hg:1},100):o:soon(o),mid1={x:MATX/2,y:MAT/2};
    const val=p=>alive().filter(o=>!o.body&&!o.aft).reduce((v,o)=>{const q=next(o),a=arcReach(p,40,q,B(o),'F'),w=o.huge?1.6:1;return a&&a.d<=2*RANGE?v+(o.side===side?-1.2:1)*w:v},0);
    const put=yes=>{if(!yes)return k();mPut(side,{kind:'tok',tok:{k:key,sq:40},key:'token',what:word,title:`Aim ${r?'a':'an'} ${word}`,text:`Within range 2 of a side edge, not under a ship. After the next flight it strikes everybody in its arc within range 2: ${r?'3 dice':'1 ion token and 2 dice'}, 1 damage for each hit.`,zones:[sideBand('l',2),sideBand('r',2)],hs:p=>{const h=Math.atan2(mid1.y-p.y,mid1.x-p.x);return [h,h+.5,h-.5]},noise:0,ai:p=>val(p)*50,
        why:(p,P)=>alive().some(o=>polyOverlap(P,corners(o,B(o))))?'Not under a ship':''},p=>{if(p&&(isHuman(side)||val(p)>=1.5)){M[key]--;mark('salvo');addTok({k:key,sq:40,x:p.x,y:p.y,h:p.h});lg(side,`${sideName(side)} aims a ${word}.`)}k()},null)};
    mAsk(side,'salvo',`Aim ${r?'a':'an'} ${word}? ${M[key]} left`,'It strikes after the next flight, friend and foe.',[{k:'y',l:'Aim it'},{k:'n',l:'Not now'}],()=>'y',a=>put(a==='y'))},
  endStart(k){this.salvo(1,()=>this.salvo(0,k))},
  actEnd(k){const hitBy=t=>alive().filter(o=>!o.aft&&!o.body).filter(o=>[o].concat(o.huge?[mateOf(o)]:[]).some(x=>{const a=arcReach(t,40,x,B(x),'F');return a&&a.d<=2*RANGE||polyOverlap(tokPoly(t),corners(x,B(x)))}));
    mSeq((G.toks||[]).filter(t=>t.k==='laser'||t.k==='ionb'),(t,nx)=>{const las=t.k==='laser';mSeq(hitBy(t),(o,n2)=>{if(!o.alive)return n2();if(!las)giveIon(o,1);const d=rollN(ATK_FACES,las?3:2),h=cnt(d,'hit');lg(o.side,`${las?'The heavy salvo':'The ion blast'} reaches ${sname(o)}: ${diceText(d)}, ${h} damage${las?'':' and 1 ion token'}.`);h?dealDamage(o,h,0,null,n2):n2()},()=>{dropTok(t);fx('blast',{x:t.x,y:t.y});nx()})},()=>flushStress(k))},
  endEnd(k){if(G.round>=8){mWin(0,'the transport held out for 8 rounds.');return k()}const g=GROUPS.find(x=>x[1]===G.round),t=g&&toksOf('scope').find(t=>t.n===g[0]);if(!t)return k();const l=G.ships.filter(s=>s.side===F1()&&s.docked==='wait'&&s.tag===g[0]);
    mArrive(l,{key:'reinforce',text:`At range 1 of marker ${g[0]}.`,zones:[[Math.max(0,t.x-165),Math.max(0,t.y-165),Math.min(MATX,t.x+165),Math.min(MAT,t.y+165)]],why:(p,P)=>polyGap(P,tokPoly(t))>RANGE?`Must be at range 1 of marker ${g[0]}`:'',ai:p=>-near(p,OX())/9},()=>{dropTok(t);k()})},
  check:oxCheck,line:r=>{const w=GROUPS.find(g=>g[1]>=G.round);return `${r?'Destroy the transport':'Keep the transport alive'}: round ${Math.max(1,G.round)} of 8.${w?` Group ${w[0]} comes after round ${w[1]}.`:''}`},
  hugeGoal:(s,p)=>(bigStay(s,p,Math.min(6,Math.max(0,8-G.round)))?0:-150)-Math.max(0,170-Math.min(p.x,p.y,MATX-p.x,MAT-p.y))/14,
  goal(s,p){const o=OX();return !o.alive?0:s.side===F1()?hitBig(s,p,o,1.6):mGuard(s,p,o,280)},worth:(s,d)=>d.huge?2.2:1};

// h3: escorts with special duties, hunters that cut off the way
const ROLES=[['Gunner','+1 attack for its own primary weapon'],['Shield hand','It may give up its action: the transport takes a free reinforce action'],['Power line','The transport gains 1 more energy'],['Second crew','The transport takes 1 more action, not reinforce or recover']];
const roleBy=i=>{const o=OX(),s=G.ms.role&&ship(G.ms.role[i]);return s&&s.alive&&o.alive&&gapTo(o,s)<=2*RANGE?s:null},inH3=()=>msIs('h3')&&!!G.ms.role;
on('pri',s=>inH3()&&roleBy(0)===s?1:0);on('energy',s=>inH3()&&s===OX()&&roleBy(2)?1:0);
on('actList',(l,s)=>inH3()&&s===OX()&&G.cur===s.id&&s.baseGone?l.filter(a=>a.a!=='RV'&&a.a!=='RI'):l);on('acted',(s,a,was,k)=>{if(inH3()&&s===OX()&&G.cur===s.id&&(a==='RV'||a==='RI'))s.baseGone=1;k()});
MSN.h3={box:'x5',camp:'H',huge:1,n:'Rock Gauntlet',d:'The transport hides among asteroids, its escort close by. The hunters come from every side.',facs:[0,1],init:0,win:['Keep the transport alive for 8 rounds.','Destroy the transport.'],
  how:['Four duties lie on the escorts. They work within range 2 of the transport.','Each hunter at range 1 of the transport blocks one of its maneuvers for the next round, a skill of 5 or more blocks three.','An asteroid costs the transport a damage card and an action.'],
  squads:()=>[oxSquad(125),mSq(1,125,{min:2})],
  setup(k){const M=G.ms;M.ban=[];M.role=null;
    mRocks(6,()=>1,usual(2,1),()=>mSteps([nx=>mShip(OX(),{zones:[band(0,3)],whole:1,hs:()=>[ahead(0),ahead(0)+Math.PI/2,ahead(0)-Math.PI/2],text:'Within range 3 of your edge, not within range 2 of a side edge.',why:(p,P)=>edgeGap(P).side<=2*RANGE?'Too close to a side edge':'',ai:p=>(Math.abs(normA(p.h-ahead(0)))<.1?30:0)-Math.abs(um(p).x-MW()*.62)/20-um(p).y/20},()=>nx()),
      nx=>mShips(smalls(0),{hs:()=>[OX().h],text:'At range 1 of the transport.',zones:[[Math.max(0,mid(OX()).x-230),Math.max(0,mid(OX()).y-230),Math.min(MATX,mid(OX()).x+230),Math.min(MAT,mid(OX()).y+230)]],why:(p,P)=>bigGap(OX(),P)>RANGE?'Must be at range 1 of the transport':'',per:(s,n)=>({ai:p=>-Math.abs(near(p,mid(OX()))-120)/4+um(p).y/30})},nx),
      nx=>{const r=[];mSeq([0,1,2,3],(i,n2)=>mWhich(F0(),'duty',`Who is the ${ROLES[i][0].toLowerCase()}?`,ROLES[i][1]+'. At most 2 duties for a ship.',smalls(0).filter(s=>r.filter(x=>x===s.id).length<2),null,l=>l.slice().sort((a,b)=>r.filter(x=>x===a.id).length-r.filter(x=>x===b.id).length||(i?0:primary(b)-primary(a)))[0],s=>{r.push(s?s.id:null);n2()}),()=>{M.role=r;nx()})},
      nx=>{const L=smalls(1).sort((a,b)=>psOf(a)-psOf(b)),own=s=>inZone(corners(s,B(s)),band(1,1));let i=0;mSeq(L,(s,n2)=>{const j=i++,rest=L.slice(j+1).reduce((a,o)=>a+o.cost,0),have=L.slice(0,j).filter(own).reduce((a,o)=>a+o.cost,0);
        mShip(s,{zones:[band(1,1),band(0,1),sideBand('l',1),sideBand('r',1)],text:'Within range 1 of any edge, not at range 1 of another ship. At least 50 points start at your own edge.',why:(p,P)=>alive().some(o=>o!==s&&!o.flags.unplaced&&polyGap(P,corners(o,B(o)))<=RANGE)?'Too close to another ship':!inZone(P,band(1,1))&&have+rest<Math.min(50,L.reduce((a,o)=>a+o.cost,0))?'50 points must start at your own edge':'',ai:p=>j%2?-near(p,mid(OX()))/9:spreadX(j)(p)-toEdge(1,p)/6},()=>n2())},nx)}],k),{ai:p=>-Math.abs(near(p,{x:MATX/2,y:MAT/2})-160)/6})},
  ready(k){cpDamage(OX(),k)},
  dialOK(s,m){const b=G.ms.ban||[];return s!==OX()||b.length>=8||!b.includes(dialOf(s).indexOf(m))},
  plan(k){const o=OX();if(o.alive)o.baseGone=0;if(o.alive&&(G.ms.ban||[]).length>=8)o.dial=0;k()},
  pickDial(s,go){const D=dialOf(s);if((G.ms.ban||[]).length<8)return go(D[s.dial]);const v=i=>{const p=hugeAt(s,D[i],hugeLen(D[i]));return offBoard(p,80)||offBoard(sternOf(p),80)?100:G.rocks.some(r=>polyOverlap(hugePoly(p),rockPoly(r)))?20:-(D[i].e||0)};
    mAsk(F1(),'block','Every maneuver is blocked: you fly the transport','Pick any maneuver.',D.map((m,i)=>({k:''+i,l:mText(m),p:hugeAt(s,m,hugeLen(m)),b:80})),()=>''+D.map((m,i)=>i).sort((a,b)=>v(b)-v(a))[0],a=>go(D[+a]))},
  hugeActs(s,l){const rock=s.rockR===G.round;if(rock){s.baseGone=1;lg(s.side,`${sname(s)} loses an action to the rocks.`)}return (rock?[]:l).concat(roleBy(3)?[s]:[])},
  endStart(k){const M=G.ms,o=OX();M.ban=[];if(!o.alive)return k();const D=dialOf(o),n=Math.min(8,fleet(1).filter(s=>!s.huge&&gapTo(o,s)<=RANGE).reduce((a,s)=>a+(PILOTS[s.pilot].ps>=5?3:1),0));if(!n)return k();
    const val=i=>{const p=hugeAt(o,D[i],hugeLen(D[i])),q=sternOf(p);return offBoard(p,80)||offBoard(q,80)?-99:G.rocks.some(r=>polyOverlap(hugePoly(p),rockPoly(r)))?-5:(D[i].e||0)*.3+Math.min(p.x,p.y,MATX-p.x,MAT-p.y)/100};
    mSeq([...Array(n).keys()],(i,nx)=>{const l=D.map((m,j)=>j).filter(j=>!M.ban.includes(j));mAsk(F1(),'block',`Block a maneuver of the transport: ${i+1} of ${n}`,'It cannot fly it next round.',l.map(j=>({k:''+j,l:mText(D[j]),p:hugeAt(o,D[j],hugeLen(D[j])),b:80})),()=>''+l.sort((a,b)=>val(b)-val(a))[0],a=>{M.ban.push(+a);nx()})},()=>{mark('blocked');lg(F1(),`${pl(n,'maneuver')} of the transport ${n===1?'is':'are'} blocked: ${M.ban.map(i=>mText(D[i])).join(', ')}.`);k()})},
  endEnd(k){if(G.round>=8){mWin(0,'the transport held out for 8 rounds.');return k()}mNewHunters(k)},check:oxCheck,
  line:r=>`${r?'Destroy the transport':'Keep the transport alive'}: round ${Math.max(1,G.round)} of 8.${(G.ms.ban||[]).length?` Blocked: ${G.ms.ban.length} of 8 maneuvers.`:''}`,
  marks:s=>(G.ms.role||[]).map((id,i)=>id===s.id?ROLES[i][0]:'').filter(Boolean).join(', '),
  hugeGoal:(s,p)=>(bigStay(s,p,Math.min(6,Math.max(0,8-G.round)))?0:-150)-Math.max(0,170-Math.min(p.x,p.y,MATX-p.x,MAT-p.y))/14,
  goal(s,p){const o=OX();return !o.alive?0:s.side===F1()?hitBig(s,p,o,1.6)+(gapNear(o,s,p)<=RANGE?.8:0):mGuard(s,p,o,(G.ms.role||[]).includes(s.id)?240:330)},worth:(s,d)=>d.huge?2.2:1};
const gapNear=(o,s,p)=>bigGap(o,corners(p,B(s)));
MACT('M_cover','Shield the transport','The transport takes a free reinforce action.',{when:'h3',stress:1,nofree:1,list(s){if(NOM||s.huge||roleBy(1)!==s)return null;const a=actionsFor0(OX()).find(a=>a.a==='RI');return a?a.opts:null},ai(s,l){const o=OX(),n=l.map(x=>enemiesOf(s).filter(e=>threatTo(e,e,ship(x.q),ship(x.q))>0).length);return Math.max(...n)>0&&(!shotsNow(s).length||n[0]+n[1]>2)?+(n[1]>n[0]):null},
  go(s,c,k){const o=OX();lg(s.side,`${sname(s)} gives up its action for the transport.`);ACTS.RI(o,c.q===o.id?0:1,()=>{(o.doneR=o.doneR||[]).push('RI')},k)}});
