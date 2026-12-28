// ===================== Short Fuse: the add-on boxes (extra jobs 67-71, end wires) =====================
// Data and rule handlers only; the engine calls them like any other job rule. With every switch off nothing here is reachable:
// the start screen offers these jobs only when their box is on (xui.js), and jobs 1-66 never read this file.
// Rules and sources: ../EXPANSION-RULES.md. The sheets of 68-70 are the printed ones (../content/x2.json); names and words are ours.
const XBOX=[{id:'x1',nm:'Marked reds',jobs:[67],tx:'Two reds on every stand, their numbers beside it. No yellows.'},{id:'x2',nm:'Pencil sheets',jobs:[68,69,70],tx:'The crew ticks a shared sheet. It moves the fuse or says what may be cut.'},{id:'x3',nm:'Two hearts',jobs:[71],tx:'For exactly two players. Point only at the stand with the heart.'},
  {id:'x5',nm:'Upright kit',lv:['Upright wires','End wires','Live ends']}];
function xJob(n,o,i){MISSIONS[n]=Object.assign({n,pl:[2,3,4,5],blue:12,red:null,yel:null,two:{},dial:'players',eq:{},chars:'standard',chEx:[],timer:null,rules:[],info:'std',tok:'num',audio:false},o,i)}
// ---------- 67: every stand holds two reds, and their numbers lie beside it ----------
xJob(67,{red:{m:'exact',n:'two_per_stand',deal:'per_stand'}},{nm:'Marked Reds',rules:[{k:'markedReds'}],
  text:'No yellows. Two reds sit on every stand. Their owner lays the numbers beside the stand: a 2 stands for red 2.5. No red markers on the track. Those tokens are gone from the supply.'});
RH.markedReds={setup(){G.ms.redm={moved:0};G.markers.red=[];
    for(const s of G.st)for(const x of s.w)if(isRed(x.id)){const t=mkTok('n',Math.floor(sv(x.id)));t.mean='red';s.side.push(t)}
    lg('Two reds sit on every stand. Their numbers lie beside it.')},
  pub(){return G.ms.redm}};
// ---------- 68, 69, 70: one shared sheet and a pencil. A cut pair ticks one box of its number, all four at once tick two ----------
// The printed sheets (Y = the yellow pair). dial: 13 pairs; fx +1 burns a step, -1 turns the fuse back, 0 nothing. rows: five rows of five, left to right.
// links: 13 pairs clockwise around a start; cup / bonus = the pairs a break cup or an extra link hangs on. One more cup hangs on no pair: it takes a link of its own.
const SHEETS={dialGrid:{cells:[[1,'Y'],[2,12],[3,11],[4,10],[5,9],[6,8],[7,7],[8,1],[9,2],[10,3],[11,4],[12,5],['Y',6]],fx:[1,-1,1,-1,1,-1,0,1,-1,1,-1,1,-1]},
  leftRight:{cells:[[1,12,8,2,'Y'],[6,2,11,7,3],[10,7,3,10,6],[5,11,8,4,9],[12,4,1,9,5]]},
  linkMap:{cells:[[3,9],[5,6],[1,11],[5,12],[2,10],[6,7],[2,8],[4,11],[7,9],['Y','Y'],[3,10],[1,12],[4,8]],cup:[1,6,10],bonus:[4,8,12]}};
xJob(68,{red:{m:'exact',n:1},yel:{m:'exact',n:4}},{nm:'Tug of War',rules:[{k:'dialGrid'}],
  text:'A sheet of 13 pairs. Cut two wires of a number and tick one of its two boxes. A full pair moves the fuse at once: six burn a step, six turn it back, one does nothing. Turned back past its start, the bomb goes off too.'});
xJob(69,{red:{m:'exact',n:1},yel:{m:'exact',n:2}},{nm:'Left to Right',rules:[{k:'leftRight'}],
  text:'Five rows of five boxes. Only a number that is next in some row may be cut: the first open box from the left. A full row opens a break cup, one is open from the start. A cup passes your turn to anyone. No number fits and no cup: a step burns.'});
xJob(70,{red:{m:'exact',n:1},yel:{m:'exact',n:4}},{nm:'Loose Ends',rules:[{k:'linkMap'}],
  text:'Thirteen pairs around a start. Three links are drawn before the first turn. Only numbers in a linked pair may be cut. A full pair gives its cutter one more link, chosen alone. Some pairs carry a break cup or an extra link. One cup stands alone: link it to open it.'});
const shK=()=>rules().map(r=>r.k).find(k=>SHEETS[k])||null;
const boxName=v=>v==='Y'?'yellow':String(v);
// open boxes of v that may be ticked now ({r,c}); all=true: every open box of v
function shOpen(k,S,v,all){const o=[];SHEETS[k].cells.forEach((row,r)=>{const next=S.t[r].indexOf(0);row.forEach((x,c)=>{if(x!==v||S.t[r][c])return;if(all||k==='dialGrid'||(k==='leftRight'?c===next:S.link[r]))o.push({r,c})})});return o}
function shSetup(k){G.ms.sheet={k,v:2,t:SHEETS[k].cells.map(r=>r.map(()=>0)),start:G.dial,cups:k==='leftRight'?1:0,used:0,link:SHEETS[k].cells.map(()=>0)}}
// ticks boxes and settles what the full rows or pairs do
function shTick(seat,list){const S=G.ms.sheet,k=S.k,D=SHEETS[k];let fx=0,moved=0,links=0;
  for(const b of list){S.t[b.r][b.c]=1;lg(`${SP(seat).nm} ticks ${boxName(D.cells[b.r][b.c])} on the sheet.`);if(S.t[b.r].includes(0))continue;
    if(k==='dialGrid'){fx+=D.fx[b.r];moved=1}else if(k==='leftRight'){S.cups++;lg(`Row ${b.r+1} is full: a break cup is ready.`,'good')}
    else{links+=1+(D.bonus.includes(b.r)?1:0);if(D.cup.includes(b.r)){S.cups++;lg('A break cup is ready.','good')}}}
  if(moved&&!fx)lg('A full pair: the fuse stays.');
  if(fx>0)advance(fx,'a full pair');else if(fx<0){if(G.dial-fx>S.start)explode('the fuse was turned back past its start');else rewind(-fx,'a full pair')}
  for(let i=0;i<links;i++)now('drawLink',{seat})}
function shCut(ev){const S=G.ms.sheet,v=ev.v;if(v==='R'||G.over)return;const all=shOpen(S.k,S,v,true);const need=Math.floor(cutCount(v)/2)-(SHEETS[S.k].cells.flat().filter(x=>x===v).length-all.length);if(need<=0)return;
  if(need>=all.length){shTick(ev.seat,all);return}const can=shOpen(S.k,S,v);if(can.length<2||can.every(b=>b.r===can[0].r)){shTick(ev.seat,(can.length?can:all).slice(0,1));return}
  ask(ev.seat,'tickBox','Tick which box?',can.map(b=>({l:shLabel(S.k,b.r),h:'tickBox',d:{seat:ev.seat,r:b.r,c:b.c}})))}
function shLabel(k,r){const D=SHEETS[k];if(k==='leftRight')return 'Row '+(r+1);return D.cells[r].map(boxName).join(' + ')+(k==='dialGrid'?[': fuse back',': no change',': fuse burns'][D.fx[r]+1]:D.cup.includes(r)?', cup':D.bonus.includes(r)?', extra link':'')}
QH.tickBox=d=>shTick(d.seat,[{r:d.r,c:d.c}]);
AG.drawLink=d=>{const S=G.ms.sheet;ask(d.seat,'drawLink',G.phase==='turn'&&!S.lone?'Tap a pair or the cup to link':'Tap a pair to link',S.link.map((x,r)=>x?null:{l:shLabel(S.k,r),h:'drawLink',d:{seat:d.seat,r}}).concat(G.phase==='turn'&&!S.lone?{l:'The lone break cup',h:'drawLink',d:{seat:d.seat,r:LONE}}:null).filter(Boolean))};
const LONE=13;   // the cup that hangs on no pair
QH.drawLink=d=>{if(d.r===LONE){G.ms.sheet.lone=1;G.ms.sheet.cups++;lg(`${SP(d.seat).nm} links the lone break cup: it is ready.`,'good');return}G.ms.sheet.link[d.r]=1;lg(`${SP(d.seat).nm} links ${SHEETS.linkMap.cells[d.r].map(boxName).join(' and ')} to the start.`)};
// break cups: at the start of your turn, pass and name the next player
const cupTo=seat=>G.ms.sheet.cups>0?G.seats.filter(q=>q.i!==seat&&hasWires(q.i)).map(q=>q.i):[];
function useCup(seat,next){const S=G.ms.sheet;S.cups--;S.used++;G.tfx.coffee=next;lg(`${SP(seat).nm} takes a break cup; ${SP(next).nm} goes next.`);G.hist.push({seat,kind:'coffee',turn:G.turn});endAction()}
QH.cupOrBurn=d=>{if(d.next!=null)useCup(d.seat,d.next);else skipTurn('no number on the sheet fits',1)};
const CUPS={moves(r,seat){return cupTo(seat).map(next=>({a:'cup',next,pass:1}))},acts:['cup'],
  legalX(r,m,seat){return G.step==='act'&&seat===G.actor&&!G.tfx.acted&&cupTo(seat).includes(m.next)?'':'no break cup for that'},doX(r,m,seat){useCup(seat,m.next)},
  stuck(r,seat){const to=cupTo(seat);if(!to.length){skipTurn('no number on the sheet fits',1);return true}
    ask(seat,'cupOrBurn','Nothing fits: use a cup?',to.map(next=>({l:'Cup: '+SP(next).nm+' goes next',h:'cupOrBurn',d:{seat,next}})).concat({l:'Burn a step',h:'cupOrBurn',d:{seat}}));return true}};
const shPub=()=>G.ms.sheet;
RH.dialGrid={setup(){shSetup('dialGrid')},cut(r,ev){shCut(ev)},eqBan(r,seat,id){return id==='eq6'&&G.dial>=G.ms.sheet.start?'the fuse is at its start':null},pub:shPub};
RH.leftRight=Object.assign({setup(){shSetup('leftRight')},cut(r,ev){shCut(ev)},name(r,seat,v){return shOpen('leftRight',G.ms.sheet,v).length?'':`${boxName(v)} is not next in any row`},pub:shPub},CUPS);
RH.linkMap=Object.assign({setup(){shSetup('linkMap')},post(){const c=clockFrom(G.captain);for(let i=0;i<3;i++)now('drawLink',{seat:c[i%G.np]})},cut(r,ev){shCut(ev)},
  name(r,seat,v){return shOpen('linkMap',G.ms.sheet,v).length?'':`${boxName(v)} is not linked yet`},
  legalCut(r,seat,m){return m.a==='solo'&&!m.ep&&remaining(m.v)===4&&shOpen('linkMap',G.ms.sheet,m.v).length<2?'all four need both boxes linked':''},pub:shPub},CUPS);
// ---------- 71: a job for exactly two, with a heart beside one of your two stands ----------
xJob(71,{pl:[2],red:{m:'exact',n:1},yel:{m:'exact',n:4,deal:'per_stand'},eq:{n:0}},{nm:'Two Hearts',rules:[{k:'hearts'}],
  text:'For exactly two. One yellow lies on every stand. Each of you puts a heart beside one of your stands. You may only point at the stand with your partner\'s heart. After your turn you may move your own heart, without a word. A couple picks its gear by the years together.'});
function heartGear(id){const i=G.eqPool.indexOf(id);if(i>=0)G.eqPool.splice(i,1);G.eq.push({id,st:'locked',down:0,cover:null,perm:0})}
// years together -> the gear: 5 = card 5, 12 = cards 1 and 2; a zero or the same digit twice = the second card is a free choice
function heartYears(y){const d=String(y).split('').map(Number);const o=[d[0]];if(d.length>1)o.push(d[1]&&d[1]!==d[0]?d[1]:0);return o}
RH.hearts={setup(){G.ms.heart={at:G.seats.map(()=>null)};const y=G.opts.years;if(!y){heartGear(G.eqPool[0]);return}for(const d of heartYears(y))if(d)heartGear('eq'+d)},
  pre(){if(G.opts.years&&heartYears(G.opts.years).includes(0))later('heartGear');for(const seat of clockFrom(G.captain))later('heartPlace',{seat})},
  target(r,seat,si,k,ctx){return ctx.tool!=='eq1111'&&G.ms.heart.at[ownerOf(si)]!==si?'only the stand with the heart':null},
  postAct(r,seat){const at=G.ms.heart.at[seat],to=standsOf(seat).find(s=>s!==at);if(!G.st[to].w.some(x=>!x.cut))return;
    ask(seat,'heartMove','Move your heart?',[{l:'Leave it',h:'heartMove',d:{seat,si:at}},{l:'Move it to stand '+heartNo(seat,to),h:'heartMove',d:{seat,si:to}}])},
  pub(){return G.ms.heart}};
const heartNo=(seat,si)=>standsOf(seat).indexOf(si)+1;
AG.heartGear=()=>ask(G.captain,'heartGear','Pick your second gear card',G.eqPool.filter(id=>EQUIP[id].pool==='base').sort((a,b)=>EQUIP[a].v-EQUIP[b].v).map(id=>({l:`${EQUIP[id].v} ${EQUIP[id].n}`,h:'heartGear',d:{id}})));
QH.heartGear=d=>{heartGear(d.id);lg(`${SP(G.captain).nm} picks ${EQUIP[d.id].n}.`)};
AG.heartPlace=d=>ask(d.seat,'heartPlace','Put your heart by a stand',standsOf(d.seat).map(si=>({l:'Stand '+heartNo(d.seat,si),h:'heartPlace',d:{seat:d.seat,si}})));
QH.heartPlace=d=>{G.ms.heart.at[d.seat]=d.si;lg(`${SP(d.seat).nm} puts a heart beside stand ${heartNo(d.seat,d.si)}.`)};
QH.heartMove=d=>{if(G.ms.heart.at[d.seat]===d.si)return;G.ms.heart.at[d.seat]=d.si;lg(`${SP(d.seat).nm} moves the heart to stand ${heartNo(d.seat,d.si)}.`)};
// ---------- the upright kit: two end wires for jobs 1 to 66 ----------
// They sort as 0 and 13, share one value of their own ('E') and are cut together. G.ew 1: a miss on one places no token, 2: it explodes.
WIRES.push({id:70,c:'e',v:null,s:0},{id:71,c:'e',v:null,s:13});const END_IDS=[70,71];
// jobs whose own rule says which number to cut, who sees which wire or what a token means leave no room for them (our list; the book names none)
const EW_NOT=['liar','searchlight','xWire','declare','bus','persCon','globCon','mole','flip','tripwire','circus','robotPatrol','oxygen','volunteer','math','memory','sir','robotFuse','redTide','unlimitedDD','robotLine','hotPotato','bunker'];
function ewOK(n){const M=MISSIONS[n];return n<=66&&M.tok!=='false'&&M.tok!=='none'&&!M.rules.some(r=>EW_NOT.includes(r.k))}
// ---------- the computer crew on the sheets (public facts only) ----------
const shOf=K=>K.ms.dialGrid||K.ms.leftRight||K.ms.linkMap||null;
function xPlan(K){return !!shOf(K)||!!K.ms.crowd}
// what ticking box b is worth in fuse steps or freedom
function shWorth(K,S,r,n){const D=SHEETS[S.k];if(S.t[r].filter(x=>!x).length>(n||1))return S.k==='leftRight'?.05:0;
  if(S.k==='leftRight')return .25;if(S.k==='linkMap')return .4+(D.bonus.includes(r)?.3:0)+(D.cup.includes(r)?.15:0);
  const f=D.fx[r];if(!f)return .1;if(f>0)return K.dial<=1?-BOOM:K.dial>=S.start?-.05:-1.6/(K.dial-1);return K.dial>=S.start?-BOOM:.7}
function xBonus(K,v,n){if(K.ms.crowd)return crBonus(K,v,n);const S=shOf(K);if(!S)return 0;const can=shOpen(S.k,S,v);const all=shOpen(S.k,S,v,true);if(!all.length)return 0;
  if(n===4&&all.length===2&&all[0].r===all[1].r)return shWorth(K,S,all[0].r,2);
  if(n===4&&all.length===2){const a=shWorth(K,S,all[0].r),b=shWorth(K,S,all[1].r);if(S.k==='dialGrid'&&a+b<-BOOM/2){const f=all.map(x=>S.t[x.r].filter(y=>!y).length>1?0:SHEETS.dialGrid.fx[x.r]);const d=K.dial-f[0]-f[1];return d<1||d>S.start?-BOOM:.2}return a+b}
  return Math.max(...(can.length?can:all).map(b=>shWorth(K,S,b.r)))}
function xCand(K,m){if(m.a!=='cup')return null;const nx=seatsAfter(K,K.seat);return m.next===nx[0]?{m,ev:-.75,p:0,why:'a break cup passes the turn'}:null}
// my heart goes where my partner can cut best: how clear a wire is to them times the chance that they hold its number
function heartBest(K,rnd,L,pick){const Z=solve(K,Math.min(L.S,40),rnd),M=sampleMasks(K,Z),Zp=solve(publicK(K),Math.min(L.S,60),rnd);const mate=K.seats.find(q=>q.i!==K.seat).i;
  return pick(d=>{let best=0,sum=0;const st=K.stands.find(s=>s.i===d.si);st.slots.forEach((x,k)=>{if(x.cut||x.v==null||x.v==='R')return;const p=pAt(Zp,d.si,k,CODE(x.v))*pHolds(M,mate,1<<CODE(x.v));if(p>best)best=p;sum+=p});return best+sum*.05+rnd()*.01})}
function xAnswer(K,q,rnd,L,held,pick){if(q.kind==='infoStd'&&K.ms.crowd)return crToken(K,rnd,held,pick);if(q.kind==='heartPlace'||q.kind==='heartMove')return heartBest(K,rnd,L,pick);if(q.kind==='heartGear')return pick(d=>({eq6:2,eq9:1.8,eq5:1.5,eq3:1.4})[d.id]||rnd());
  const S=shOf(K);if(!S)return null;
  if(q.kind==='tickBox')return pick(d=>shWorth(K,S,d.r)+rnd()*.01);
  if(q.kind==='cupOrBurn'){const Z=solve(K,Math.min(L.S,40),rnd),M=sampleMasks(K,Z);let mask=0;for(const v of NUMS.concat(['Y']))if(shOpen(S.k,S,v).length&&!K.fin[v])mask|=1<<CODE(v);return pick(d=>d.next==null?-1:pHolds(M,d.next,mask)+rnd()*.01)}
  if(q.kind==='drawLink'){const Z=solve(K,Math.min(L.S,60),rnd,0,L.ch);const D=SHEETS.linkMap;
    const worth=v=>{if(K.fin[v]||!K.tot[v])return 0;let s=held[v]?bestFor(K,Z,v,null).p+.2:0;for(const st of K.stands)for(const x of st.slots)if(!x.cut&&x.tok.some(t=>t.v===v))s+=.35;return shOpen('linkMap',S,v).length?s*.35:s};
    return pick(d=>d.r===LONE?.1:D.cells[d.r].reduce((a,v)=>a+worth(v),0)+(D.cup.includes(d.r)?.2:0)+(D.bonus.includes(d.r)?.4:0)+rnd()*.02)}
  return null}
