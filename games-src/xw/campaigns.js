// ---------- the printed campaigns of the big boxes: progress sheet, rosters, what a mission leaves behind and which one comes next (facts: content/missions.json "campaigns"). No page here: campaign-view.js ----------
// CAMPS[key]={box, n, d, sheet(st): rows of the progress sheet, next(st): mission key or null, why(st): why this one, won(st): role that took the campaign or null,
//   start(st), squads(st,k): [role 0, role 1], cp(st,k): what the mission must know, after(st,k,w): fills st.todo, ask(st,job): a question, ans(st,job,a) }
// st = {k, side: role of the player, log:[{k, w: role or 'draw'}], todo:[jobs], ...}. Plain JSON, kept in the page's storage
const CAMPS={};let CST0={};
// draws need a game to take their dice from: a small one that lasts for one call
function cpDraw(k,fn){const old=G;G={rng:(old?old.rng^0x5bd1e995:freshSeed())>>>0,ms:{k,D:0,A:1},ex:Object.assign({},CST0.ex),fac:MSN[k].facs.slice(),ships:[],toks:[],pts:[0,0],players:[{},{}],log:[]};try{return fn()}finally{if(old)old.rng=G.rng;G=old}}
const uniqs=l=>l.flatMap(e=>[PILOTS[e.p]].concat(e.u.map(u=>UPGRADES[u]))).filter(X=>X.uniq);
// the open slots of a ship with these cards: does one more fit?
function cardFits(p,us,x,ex){if(us.includes(x)||!upgradesFor(p,ex).concat(Object.keys(UPGRADES).filter(k=>us.some(u=>addedSlots(UPGRADES[u]).some(sl=>slotFits(sl,UPGRADES[k]))))).includes(x))return false;const U=UPGRADES[x];if(U.minPs&&PILOTS[p].ps<U.minPs||U.ship&&U.ship!==PILOTS[p].ship||U.only&&!U.only(PILOTS[p],SHIPS[PILOTS[p].ship])||U.takes||U.rm||U.must)return false;
  const open=PILOTS[p].u.concat(us.flatMap(u=>addedSlots(UPGRADES[u])));for(const u of us){const i=open.findIndex(sl=>slotFits(sl,UPGRADES[u]));if(i>=0)open.splice(i,1)}return open.some(sl=>slotFits(sl,U))}
const cheapOf=p=>cheapest(PILOTS[p].ship)||p,cName=e=>PILOTS[e.p].n,ofLog=(st,k)=>st.log.find(l=>l.k===k);
function campNew(k,side){const st={k,side,log:[],todo:[]};CST0=st;st.ex=Object.assign({},typeof UI!=='undefined'&&UI.ex||{},{[CAMPS[k].box]:1},...(MSN[CAMPS[k].keys[0]].with||[]).map(b=>({[b]:1})));CAMPS[k].start(st);campRun(st);return st}
// the end of a battle: note the winner, then everybody does what the sheet says. A question for the computer is answered at once
function campEnd(st,g){const C=CAMPS[st.k],k=g.ms.k;if(st.seed===g.seed||C.next(st)!==k)return false;st.seed=g.seed;st.news=[];CST0=st;const w=g.winner==='draw'?'draw':(+g.winner[1]-1)===g.ms.D?0:1;st.log.push({k,w});C.after(st,k,w,g);campRun(st);return true}
function campRun(st){const C=CAMPS[st.k];CST0=st;let n=0;while(st.todo.length&&n++<60){if(C.run&&C.run(st,st.todo[0])){st.todo.shift();continue}const q=C.ask(st,st.todo[0]);if(!q||!q.opts.length){st.todo.shift();continue}if(q.who===st.side)return;campDo(st,q,q.ai(q.opts))}if(!st.todo.length&&C.pick)C.pick(st)}
function campDo(st,q,a){const j=st.todo.shift();CAMPS[st.k].ans(st,j,a)}
function campAnswer(st,a){const q=campAsk(st);if(!q||!q.opts.some(o=>o.k===a))return false;campDo(st,q,a);campRun(st);return true}
const campAsk=st=>{CST0=st;return st.todo.length?CAMPS[st.k].ask(st,st.todo[0]):null};
const nextOf=(st,tree,first)=>{let k=first;for(const l of st.log){const t=tree[k];k=t?t[l.w]:null}return k};
// what is left of a huge ship: its damage cards, also when it was destroyed
on('save',d=>{if(d.huge&&!d.body&&G.ms&&G.ms.cp)(G.ms.cpD=G.ms.cpD||{})[d.type]=d.dmg.map(x=>({c:x.c,up:!!x.up}));return false});
const leftDmg=(g,type)=>{const s=g.ships.find(s=>s.type===type);return s&&s.dmg.length?s.dmg:g.ms.cpD&&g.ms.cpD[type]||[]};

// ---- the supply line: one transport, a fleet of up to 9 ships, three hunting squads written down before the first battle ----
const HMAX={h1:125,h2:140,h3:125};
CAMPS.H={box:'x5',n:'Flight of the Ox',d:'Three missions with one transport. What is lost stays lost, and the last battle decides.',keys:['h1','h2','h3'],roles:['Guard the transport','Hunt the transport'],
  start(st){cpDraw('h1',()=>{const used=[],free=o=>Object.assign({ok:P=>!P.uniq||!used.includes(uname(P)),upOk:U=>!U.uniq||U.slot==='T'||!used.includes(uname(U))},o),add=l=>{for(const X of uniqs(l))if(X.slot!=='T')used.push(uname(X));return l};
      st.imp={h1:add(mSq(1,100,free({min:2}))),h2:add(h2Squad(used)),h3:add(mSq(1,125,free({min:2})))};
      const x=bigFit('oxcrew',['m_retro'],rnd(9));let id=0;st.ox={p:'oxcrew',u:x.e.u,cost:x.cost};const f=mSq(0,200-x.cost,{min:6,max:9,ok:P=>!x.e.u.some(u=>UPGRADES[u].uniq&&uname(UPGRADES[u])===uname(P))});st.fleet=f.map(e=>({id:'r'+id++,p:e.p,u:PILOTS[e.p].uniq?e.u:[],free:[]}));
      const pool=[...new Set(st.fleet.flatMap(e=>upgradesFor(e.p,st.ex).filter(u=>!UPGRADES[u].huge&&cardFits(e.p,[],u,st.ex))))];st.res=shuffle(pool).slice(0,8);st.dmg=[]});this.pick(st)},
  next:st=>['h1','h2','h3'][st.log.length]||null,won:st=>st.log.length>2?st.log[2].w:null,
  why:st=>st.log.length?`${st.log.length===2?'The last mission: whoever wins it wins the campaign.':'The missions follow each other, whoever wins.'}`:'The transport leaves its base.',
  sheet:st=>CAMPS.H.keys.map((k,i)=>({k,n:MSN[k].n,w:(ofLog(st,k)||{}).w,now:st.log.length===i})),
  rowCost:(st,e)=>pilotCost({p:e.p,u:e.u.concat(((st.sel||{}).res||{})[e.id]||[])}),
  // what the player has chosen for the next battle: points, and '' or what is wrong
  check(st){const k=this.next(st),l=st.fleet.filter(e=>st.sel.ids.includes(e.id)),sum=st.ox.cost+l.reduce((a,e)=>a+this.rowCost(st,e),0),us=l.flatMap(e=>(st.sel.res[e.id]||[])),dup=us.find((u,i)=>UPGRADES[u].uniq&&us.indexOf(u)!==i);
    return {sum,max:HMAX[k],why:!l.length?'Pick at least 1 ship':sum>HMAX[k]?`${sum-HMAX[k]} points too many`:dup?`${UPGRADES[dup].n} is unique: only once`:''}},
  toggle(st,id){const S=st.sel;if(S.ids.includes(id)){S.ids=S.ids.filter(x=>x!==id);delete S.res[id]}else S.ids.push(id)},
  canTake(st,e,u){const has=e.u.concat(e.free,st.sel.res[e.id]||[]);return !has.includes(u)&&cardFits(e.p,has,u,st.ex)&&!(UPGRADES[u].uniq&&Object.values(st.sel.res).some(l=>l.includes(u)))&&!st.fleet.some(o=>st.sel.ids.includes(o.id)&&o!==e&&UPGRADES[u].uniq&&(uname(PILOTS[o.p])===uname(UPGRADES[u])||o.u.concat(o.free).some(x=>uname(UPGRADES[x])===uname(UPGRADES[u]))))},
  card(st,id,u){const l=st.sel.res[id]=st.sel.res[id]||[];if(l.includes(u))st.sel.res[id]=l.filter(x=>x!==u);else l.push(u)},
  // the best use of the points: every choice of ships is looked at, then cards fill the rest
  pick(st){const k=this.next(st);if(!k)return;const max=HMAX[k]-st.ox.cost,F=st.fleet;let best=[],bv=-1;for(let m=1;m<1<<F.length;m++){const l=F.filter((e,i)=>m>>i&1),c=l.reduce((a,e)=>a+pilotCost(e),0);if(c<=max&&c*10+Math.min(l.length,5)>bv){bv=c*10+Math.min(l.length,5);best=l}}
    st.sel={ids:best.map(e=>e.id),res:{}};let left=max-best.reduce((a,e)=>a+pilotCost(e),0);for(const e of best)for(const u of st.res)if(UPGRADES[u].pts<=left&&this.canTake(st,e,u)&&(st.sel.res[e.id]||[]).length<2){this.card(st,e.id,u);left-=UPGRADES[u].pts}},
  squads(st,k){return [[{p:'oxcrew',u:st.ox.u.slice()}].concat(st.fleet.filter(e=>st.sel.ids.includes(e.id)).map(e=>({p:e.p,u:e.u.concat(e.free,st.sel.res[e.id]||[]),tag:e.id}))),st.imp[k].map(e=>({p:e.p,u:e.u.slice(),tag:e.tag}))]},
  cp:st=>({k:'H',dmg:st.dmg.slice()}),
  after(st,k,w,g){const lives=id=>g.ships.some(s=>s.tag===id&&s.alive),out=st.sel.ids;st.peek=null;st.alive=out.filter(lives);st.dead=out.filter(id=>!lives(id)&&PILOTS[st.fleet.find(e=>e.id===id).p].uniq);
    if(st.log.length>2){st.todo=[];return}st.cards=leftDmg(g,'oxen').map(x=>({c:x.c,up:!!x.up}));for(const c of st.dmg){const i=st.cards.findIndex(x=>x.c===c);if(i>=0)st.cards.splice(i,1)}
    st.todo=[{t:'dmg'}].concat(w===1?[{t:'erase'}]:[],[{t:'dead'},{t:'free'}]);if(w===0)st.peek=this.next(st)},
  ask(st,j){const pick=f=>l=>l.slice().sort((a,b)=>f(b)-f(a))[0].k;
    if(j.t==='dmg'){const up1=st.cards.filter(x=>x.up),dn=st.cards.filter(x=>!x.up),l=[...new Set(up1.map(x=>x.c))].map(c=>({k:c,l:`${DAMAGE[c].n}: ${DAMAGE[c].t}`}));if(dn.length>=5)l.push({k:'?',l:'One of its facedown cards, at random'});return l.length?{who:1,title:'Which damage stays?',text:'The transport starts every later mission with this card.',opts:l.concat([{k:'-',l:'None'}]),ai:pick(o=>o.k==='-'?0:o.k==='?'?2:DAMAGE[o.k].k==='direct'?5:3)}:null}
    if(j.t==='erase')return {who:1,title:'What does the guard lose?',text:'You won: strike one ship that did not survive or stayed at home, or two of the spare cards. A unique ship is replaced by a plain one.',opts:st.fleet.filter(e=>!st.alive.includes(e.id)).map(e=>({k:e.id,l:`${cName(e)} (${pilotCost(e)} points)`,v:pilotCost(e)-(PILOTS[e.p].uniq?PILOTS[cheapOf(e.p)].pts:0)})).concat(st.res.length?[{k:'res',l:'Two spare cards',v:4}]:[]),ai:pick(o=>o.v)};
    if(j.t==='res')return {who:1,title:`Strike spare card ${j.n} of 2`,text:'',opts:st.res.map(u=>({k:u,l:`${UPGRADES[u].n} (${UPGRADES[u].pts})`})),ai:pick(o=>UPGRADES[o.k].pts)};
    if(j.t==='free'){const l=st.fleet.filter(e=>st.alive.includes(e.id)&&PILOTS[e.p].uniq&&!st.dead.includes(e.id));return l.length?{who:0,title:'Who earns free cards?',text:'One unique ship that survived gets cards worth up to 5 points. They cost nothing from now on.',opts:l.map(e=>({k:e.id,l:cName(e)})).concat([{k:'-',l:'Nobody'}]),ai:l=>l[0].k}:null}
    if(j.t==='fcard'){const e=st.fleet.find(e=>e.id===j.id),l=e?Object.keys(UPGRADES).filter(u=>!UPGRADES[u].huge&&UPGRADES[u].pts<=j.left&&UPGRADES[u].pts>0&&(!UPGRADES[u].ex||st.ex[UPGRADES[u].ex])&&cardFits(e.p,e.u.concat(e.free),u,st.ex)&&!(UPGRADES[u].uniq&&uniqs(st.fleet).some(X=>uname(X)===uname(UPGRADES[u])))):[];
      return l.length?{who:0,title:`A free card for ${cName(e)}`,text:`${j.left} points left.`,many:1,opts:l.map(u=>({k:u,l:`${UPGRADES[u].n} (${UPGRADES[u].pts})`,t:UPGRADES[u].t})).concat([{k:'-',l:'Done'}]),ai:l=>l.slice().sort((a,b)=>(UPGRADES[b.k]||{pts:-1}).pts-(UPGRADES[a.k]||{pts:-1}).pts)[0].k}:null}},
  run(st,j){if(j.t==='dead'){for(const id of st.dead){const e=st.fleet.find(e=>e.id===id);if(e&&PILOTS[e.p].uniq)this.strike(st,id,'was destroyed')}return true}},
  ans(st,j,a){if(j.t==='dmg'){if(a==='?'){const l=st.cards.filter(x=>!x.up);a=l[cpDraw('h1',()=>rnd(l.length))].c}if(a!=='-'){st.dmg.push(a);(st.news=st.news||[]).push(`The transport keeps its damage: ${DAMAGE[a].n}.`)}}
    else if(j.t==='erase'){if(a==='res')st.todo.unshift({t:'res',n:1},{t:'res',n:2});else this.strike(st,a,'leaves your fleet: the hunters won and strike one ship')}
    else if(j.t==='res'){st.res=st.res.filter(u=>u!==a);(st.news=st.news||[]).push(`The spare card ${UPGRADES[a].n} is gone: the hunters won and strike it.`)}
    else if(j.t==='free'&&a!=='-')st.todo.unshift({t:'fcard',id:a,left:5});
    else if(j.t==='fcard'&&a!=='-'){st.fleet.find(e=>e.id===j.id).free.push(a);st.todo.unshift({t:'fcard',id:j.id,left:j.left-UPGRADES[a].pts})}},
  strike(st,id,why){const e=st.fleet.find(e=>e.id===id);(st.news=st.news||[]).push(`${cName(e)} ${why}.${PILOTS[e.p].uniq?` ${PILOTS[cheapOf(e.p)].n} takes the place.`:''}`);if(PILOTS[e.p].uniq)Object.assign(e,{p:cheapOf(e.p),u:[],free:[]});else st.fleet=st.fleet.filter(x=>x!==e)}};

// ---- campaigns whose squadrons are built anew for every battle inside the limits of the sheet; unique ships and cards that were shot down are gone ----
const lostNames=(g,r)=>{const side=r?1-g.ms.D:g.ms.D;return g.ships.filter(s=>s.side===side&&!s.huge&&!s.thing&&!s.alive&&!s.fled&&!s.docked).flatMap(s=>[PILOTS[s.pilot]].concat(s.ups.map(u=>UPGRADES[u.id]))).filter(X=>X&&X.uniq).map(uname)};
const treeCamp=o=>Object.assign({redraw:()=>true,start(st){st.gone=[[],[]];if(this.begin)this.begin(st)},next(st){const k=nextOf(st,this.tree,this.first);return MSN[k]?k:null},
  pick(st){const k=this.next(st);if(k&&(!st.sq||st.sq.k!==k))this.draw(st)},
  // both squadrons, or only that of one role
  draw(st,r){const k=this.next(st),q=cpDraw(k,()=>MSN[k].draw(this.limits(st,k)));st.sq={k,q:r==null||!st.sq||st.sq.k!==k?q:st.sq.q.map((x,i)=>i===r?q[i]:x)}},
  limits:(st,k)=>({camp:1,gone:st.gone[0].concat(st.gone[1])}),squads(st,k){if(!st.sq||st.sq.k!==k)this.draw(st);return st.sq.q.map(l=>l.map(e=>({p:e.p,u:e.u.slice(),tag:e.tag})))},
  after(st,k,w,g){for(const r of [0,1])st.gone[r]=[...new Set(st.gone[r].concat(lostNames(g,r)))];if(this.note)this.note(st,k,w,g)},ask:()=>null,ans(){},
  sheet(st){const rows=st.log.map(l=>({k:l.k,n:MSN[l.k].n,w:l.w})),k=this.next(st);if(k)rows.push({k,n:MSN[k].n,now:1});if(this.won(st)==null)for(let i=rows.length;i<this.stages.length;i++)rows.push({n:this.stages[i]?MSN[this.stages[i]].n:'Battle '+(i+1),x:this.stages[i]?'Later':'Depends on who wins'});return rows}},o);
const BANT=()=>['wren','varn','varek','tarn','hex'].map(k=>uname(PILOTS[k])).concat(uname(UPGRADES.t_writ));
CAMPS.T=treeCamp({box:'x6',n:'No Way Back',d:'One frigate, four battles. Who wins decides where the next one is fought.',keys:['t1','t2a','t2b','t3a','t3b','t4'],roles:['Fly the frigate','Hunt the frigate'],first:'t1',stages:['t1',null,null,'t4'],
  tree:{t1:{0:'t2a',1:'t2b'},t2a:{0:'t3a',1:'t3b'},t2b:{0:'t3a',1:'t3b'},t3a:{0:'t4',1:'t4'},t3b:{0:'t4',1:'t4'}},won:st=>(ofLog(st,'t4')||{}).w,
  why(st){const l=st.log[st.log.length-1],w=st.log.filter(x=>x.w===1).length;if(!l)return 'A patrol stops the frigate.';if(l.k==='t1')return l.w?`The frigate got away with a broken ${st.sect==='a'?'stern':'bow'}: it must be patched up.`:'The frigate came through and stops for fuel.';if(l.k[1]==='2')return l.w?'The frigate is damaged: only its jump drive can save it.':'The frigate is safe for now and listens in on the enemy.';return `The last battle decides the campaign. The hunters won ${w} of 3 missions: ${2+w} charges are live, the frigate gets ${pl(3-w,'more card')}.`},
  limits:(st,k)=>({camp:1,gone:st.gone[0].concat(st.gone[1],['t1','t2a','t2b'].includes(k)?BANT():[]),w1:st.log.filter(x=>x.w===1).length}),
  note(st,k,w,g){if(k==='t1')st.sect=g.ms.sect||null},cp:(st,k)=>({k:'T',sect:k==='t2b'?st.sect:null,w1:st.log.filter(x=>x.w===1).length})});
const TITLES=['t_iron','t_tire','t_ring'];
CAMPS.R=treeCamp({box:'x11',n:'The Long Arm',d:'A frigate and its hunters against a stubborn squadron. Three to four battles, and more than one way to the end.',keys:['r1','r2','r3a','r3b','r4'],roles:['Fight the frigate','Fly the frigate'],first:'r1',stages:['r1','r2',null,null],
  tree:{r1:{0:'r2',1:'r2',draw:'r2'},r2:{0:'r3a',1:'r3b',draw:'r4'},r3a:{0:'end0',1:'r4'},r3b:{0:'r4',1:'end1'}},
  won(st){const l=st.log[st.log.length-1];return !l?null:l.k==='r3a'&&l.w===0?0:l.k==='r3b'&&l.w===1?1:l.k==='r4'?l.w:null},
  begin(st){st.todo=[{t:'title'}]},
  ask:(st,j)=>j.t==='title'?{who:1,title:'Name the frigate',text:'It keeps this title for the whole campaign.',opts:TITLES.map(u=>({k:u,l:UPGRADES[u].n,t:UPGRADES[u].t})),ai:l=>l[Date.now()%l.length].k}:j.t==='bonus'?{who:1,title:'Which reward for the next battle?',text:'Both the frigate and the new fighters destroyed two ships or more. Pick one, it costs nothing.',opts:[{k:'r',l:'A second ion battery for the frigate'},{k:'t',l:'Prime Refit and a system card for each Talon Prime'}],ai:()=>'r'}:null,
  ans(st,j,a){if(j.t==='title')st.title=a;else st.bonus=a},
  note(st,k,w,g){if(k!=='r1')return;const r=g.ms.kr>=2,t=g.ms.kt>=2;st.bonus=r?'r':t?'t':null;if(r&&t)st.todo=[{t:'bonus'}]},
  limits:(st,k)=>({camp:1,gone:st.gone[0].concat(st.gone[1]),title:st.title,bonus:k==='r2'?st.bonus:null}),cp:()=>({k:'R'}),
  why(st){const l=st.log[st.log.length-1],b=st.bonus&&l&&l.k==='r1'?` The frigate's side earned a reward: ${st.bonus==='r'?'a second ion battery':'better Talon Primes'}.`:'';if(!l)return `The frigate leaves the yard${st.title?' as '+UPGRADES[st.title].n:''}.`;return l.k==='r1'?'The attackers follow a false trail into an ion storm.'+b:l.k==='r2'?l.w==='draw'?'One prisoner on each side of a draw: both race for the last wreck.':l.w?'The frigate has prisoners and offers an exchange.':'The damaged frigate hides in a shower of rocks. If the attackers win here, the campaign is theirs.':'Nobody could finish it: the last battle decides.'}});
CAMPS.G=treeCamp({box:'x15',n:'The Brood Hunt',d:'One champion against one carrier, three battles long. Both keep the cards they start with.',keys:['g1','g2','g3a','g3b'],roles:['Lead the champion','Lead the carrier'],first:'g1',stages:['g1','g2',null],
  tree:{g1:{0:'g2',1:'g2',draw:'g2'},g2:{0:'g3a',1:'g3b',draw:'g3b'}},won:st=>(st.log[2]||{}).w,
  begin(st){st.todo=[{t:'lead'},{t:'title'}]},
  ask:(st,j)=>j.t==='lead'?{who:0,title:'Who is the champion?',text:'A unique large ship. It flies in every battle and its cards stay on it.',opts:leadPool(st.ex).map(p=>({k:p,l:`${PILOTS[p].n}, ${PILOTS[p].pts} points`,t:PILOTS[p].t})),ai:l=>l[Date.now()%l.length].k}:{who:1,title:'Name the carrier',text:'It keeps this title for the whole campaign.',opts:BTITLES.map(u=>({k:u,l:`${UPGRADES[u].n} (${UPGRADES[u].pts})`,t:UPGRADES[u].t})),ai:l=>l[Date.now()%l.length].k},
  ans(st,j,a){if(j.t==='lead')st.lead=cpDraw('g1',()=>leadFit(a,st.ex));else st.title=a},after(){},
  limits:st=>({camp:1,lead:st.lead,title:st.title}),cp:st=>({k:'G',prev:st.log.length?st.log[st.log.length-1].w:null}),
  why(st){const l=st.log[st.log.length-1];if(!l)return `${st.lead?PILOTS[st.lead.p].n:'The champion'} takes a listening array apart.`;if(l.k==='g1')return l.w===1?'The champion was hit and starts with a damage card, but turns the tables.':'The carrier was hurt and starts 2 shields down. Now the champion wants to take it.';return l.w===0?'The carrier is taken: now it must reach safety.':l.w===1?'The carrier shook them off and follows them home. It starts with 3 energy.':'The carrier was destroyed, a new one follows them home, 1 shield down.'}});

// ---- the trade route: rosters with an active part and a reserve. st.f2 = the outlaws, st.o[faction] = the two rosters of the opponent; the outlaws take one of them over in the first battle ----
// e = {id, p, u}. st.sel[role] = what moves from the reserve to the active part for the next battle (basic:1 = the plain ship that is always there)
const CLIM={c1:[60,120],c2a:[100,150],c2b:[100,150],c3:[150,200]},CBASIC=[{p:'bandit',u:[]},{p:'drill',u:[]},{p:'gnatling',u:['t_lightg']}],sumOf=l=>l.reduce((a,e)=>a+pilotCost(e),0);
CAMPS.C={box:'x20',n:'The Long Way Home',d:'One cruiser, two offers, three battles. Who the outlaws help in the first one decides where the second is fought.',keys:['c1','c2a','c2b','c3'],roles:['Lead the outlaws','Hunt the outlaws'],who:['Rim Outlaws','Compact and Armada'],
  start(st){st.gone=[];st.n=0;st.cru={u:['u_heavyt'],left:0,dmg:[]};st.sel=[[],[]];st.ally=st.opp=null;this.roll(st,0);this.roll(st,1)},
  own:(st,l)=>l.map(e=>({id:'r'+st.n++,p:e.p,u:e.u})),
  // n points of ships for a faction, no name twice in the rosters of one player and nobody who was shot down
  buy(st,f,n,have){return cpDraw('c1',()=>{const o=noDup(have),ok=o.ok;return this.own(st,mSq(f,n,{max:5,ok:P=>ok(P)&&!(P.uniq&&st.gone.includes(uname(P))),upOk:o.upOk}))})},
  roll(st,r){if(r===0){const act=this.own(st,[GNAT()]);st.f2={act,res:this.buy(st,2,60,act)};return}st.o={};let have=[];for(const f of [1,0]){const act=this.buy(st,f,60,have);have=have.concat(act);const res=this.buy(st,f,60,have);have=have.concat(res);st.o[f]={act,res}}},
  ros:(st,r)=>r===0?st.f2:st.opp!=null?st.o[st.opp]:{act:st.o[1].act.concat(st.o[0].act),res:st.o[1].res.concat(st.o[0].res)},
  facs:(st,k)=>k==='c3'?[2,st.opp]:MSN[k].facs.slice(),
  next:st=>['c1',st.ally===0?'c2a':'c2b','c3'][st.log.length]||null,won:st=>st.log.length>2?st.log[2].w:null,
  why(st){const l=st.log[st.log.length-1];if(!l)return 'The outlaws sell weapons to the Compact when an Armada patrol turns up.';return l.k==='c1'?st.ally?'The outlaws helped the Armada: now they guard its prisoners.':'The outlaws helped the Compact: together they steal the data of the Armada.':'Both sides call everything they have left. Whoever wins this battle wins the campaign.'},
  sheet(st){const rows=st.log.map(l=>({k:l.k,n:MSN[l.k].n,w:l.w})),k=this.next(st);if(k)rows.push({k,n:MSN[k].n,now:1});if(rows.length<2)rows.push({n:'Battle 2',x:'Depends on who the outlaws help'});if(rows.length<3)rows.push({n:MSN.c3.n,x:'The winner takes the campaign'});return rows},
  basicOf:(st,r)=>CBASIC[r===0?2:st.opp],
  squad(st,r){return this.ros(st,r).act.concat(st.sel[r])},
  check(st,r){if(r==null)r=st.side;const k=this.next(st),l=this.squad(st,r),sum=sumOf(l),max=CLIM[k][r],min=k==='c2a'&&r?5:k==='c2b'&&r?2:1;return {sum,max,why:sum>max?`${sum-max} points too many`:l.length<min?`At least ${min} ship${min>1?'s':''}`:''}},
  toggle(st,id){const r=st.side,S=st.sel[r],i=S.findIndex(e=>e.id===id);if(i>=0)S.splice(i,1);else if(id==='basic')S.push(Object.assign({id:'b'+st.n++,basic:1},this.basicOf(st,r)));else{const e=this.ros(st,r).res.find(e=>e.id===id);if(e)S.push(e)}},
  // as much as fits: the dearest ships first, plain ones fill the rest
  pick(st){const k=this.next(st);if(!k)return;st.sel=[[],[]];if(k==='c1')return;for(const r of [0,1]){const R=this.ros(st,r),max=CLIM[k][r],S=st.sel[r];let sum=sumOf(R.act);const need=k==='c2a'&&r?Math.max(0,5-R.act.length):0;
      for(const e of R.res.slice().sort((a,b)=>pilotCost(b)-pilotCost(a)))if(sum+pilotCost(e)+Math.max(0,need-S.length-1)*12<=max){S.push(e);sum+=pilotCost(e)}while(sum+12<=max&&R.act.length+S.length<12){S.push(Object.assign({id:'b'+st.n++,basic:1},this.basicOf(st,r)));sum+=12}}},
  redraw:st=>!st.log.length||st.side===1&&!!(st.fresh||[]).length,
  draw(st,r){if(!st.log.length)this.roll(st,r);else{const R=this.ros(st,1);R.res=R.res.filter(e=>!st.fresh.includes(e.id));this.grow(st)}this.pick(st)},
  grow(st){const R=st.o[st.opp],l=this.buy(st,st.opp,60,R.act.concat(R.res));R.res=R.res.concat(l);st.fresh=l.map(e=>e.id)},
  squads(st,k){const f=e=>({p:e.p,u:e.u.slice(),tag:e.id});return [[{p:'trader1',u:st.cru.u.slice()}].concat(this.squad(st,0).map(f)),this.squad(st,1).map(f)]},
  cp(st,k){const rest=r=>{const R=this.ros(st,r),l=R.res.filter(e=>!st.sel[r].includes(e)).map(e=>Object.assign({},e));if(k==='c3')l.push(Object.assign({basic:1},this.basicOf(st,r)));if(k==='c1'&&r)for(const f of [1,0])for(let n=(60-sumOf(st.o[f].res))/12|0;n>0;n--)l.push(Object.assign({basic:1,id:'b'+st.n++},CBASIC[f]));return l};
    return {k:'C',prev:st.log.length?st.log[st.log.length-1].w:null,dmg:st.cru.dmg.slice(),res:[rest(0),rest(1)]}},
  after(st,k,w,g){const at=id=>g.ships.find(s=>s.tag===id),left=s=>!!s&&(s.alive||s.docked||s.fled||(g.ms.dead||[]).some(x=>x.id===s.id&&x.off)),came=e=>!at(e.id)||left(at(e.id));// a ship that left the mat is not destroyed
    const lose=l=>{for(const e of l)if(!came(e)&&PILOTS[e.p].uniq)st.gone.push(uname(PILOTS[e.p]));return l.filter(came)};
    for(const r of [0,1]){if(r&&st.opp==null)continue;const R=this.ros(st,r),ids=st.sel[r].map(e=>e.id);R.res=R.res.filter(e=>!ids.includes(e.id));R.act=lose(R.act.concat(st.sel[r]))}
    if(k==='c1'){st.ally=g.ms.ally;st.opp=1-st.ally;const A=st.o[st.ally],O=st.o[st.opp],joined=O.res.filter(e=>at(e.id)).concat(g.ships.filter(s=>/^b/.test(s.tag||'')&&s.side===g.ms.A).map(s=>({id:s.tag,p:s.pilot,u:s.ups.map(u=>u.id),basic:1})));
      st.f2.act=st.f2.act.concat(lose(A.act));st.f2.res=st.f2.res.concat(A.res);O.act=lose(O.act.concat(joined));O.res=O.res.filter(e=>!joined.includes(e));delete st.o[st.ally]}
    st.sel=[[],[]];st.fresh=[];if(st.log.length>2){st.todo=[];return}
    const t=g.ships.find(s=>s.type==='trader'),off=(g.ms.dead||[]).some(x=>x.id===t.id&&x.off);st.cards=t.alive||t.fled||off?[]:[...new Set(leftDmg(g,'trader').map(x=>x.c))];st.cru.left+=10;st.todo=[{t:'dmg'},{t:'fit'},{t:'grow'}]},
  ask(st,j){if(j.t==='dmg')return st.cards.length?{who:1,title:'Which damage stays?',text:'The cruiser was destroyed. It is patched up, but starts every later battle with this card.',opts:st.cards.map(c=>({k:c,l:`${DAMAGE[c].n}: ${DAMAGE[c].t}`})),ai:l=>l.slice().sort((a,b)=>(DAMAGE[b.k].k==='direct')-(DAMAGE[a.k].k==='direct'))[0].k}:null;
    if(j.t==='fit'){const l=hugeOpts('trader1',st.cru.u,st.cru.left,st.ex).filter(u=>!(UPGRADES[u].uniq&&uniqs(st.f2.act.concat(st.f2.res)).some(X=>uname(X)===uname(UPGRADES[u]))));return l.length?{who:0,title:'A new card for the cruiser?',text:`${st.cru.left} points to spend. What you do not spend is kept for later.`,opts:l.map(u=>({k:u,l:`${UPGRADES[u].n} (${UPGRADES[u].pts})`,t:UPGRADES[u].t})).concat([{k:'-',l:'Keep the points'}]),ai:l=>l.slice().sort((a,b)=>(UPGRADES[b.k]||{pts:-1}).pts-(UPGRADES[a.k]||{pts:-1}).pts)[0].k}:null}return null},
  run(st,j){if(j.t!=='grow')return false;this.grow(st);return true},
  ans(st,j,a){if(j.t==='dmg')st.cru.dmg.push(a);else if(j.t==='fit'&&a!=='-'){st.cru.u.push(a);st.cru.left-=UPGRADES[a].pts;st.todo.unshift({t:'fit'})}}};
