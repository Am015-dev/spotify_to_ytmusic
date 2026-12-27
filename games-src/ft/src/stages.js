// ---------- The first game on the page: "Stage 1 of 4", its two cards, the one line, what is explained later, the result. Rules part: first.js. ----------
const STNAME=['','Claim a tile','Five colours','Djinns and goods','Finish the game'],STGOAL=['','claim a tile','have more Advisors than Farid','win a djinn and a good','beat Farid'];
const COLW={vizier:'yellow',elder:'white',merchant:'green',builder:'blue',assassin:'red'};
const stDone=v=>{try{if(v)localStorage.setItem('soq_first','1');return localStorage.getItem('soq_first')==='1'}catch(e){return false}};
function firstStart(){if(JR.on)jExit();resetScene();UI.stepping=1;try{firstDeal(FIRSTG.SEEDS[Math.floor(Math.random()*FIRSTG.SEEDS.length)])}finally{UI.stepping=0}UI.fx.length=0;UI.modal='stage';refresh()}
// a stage is over: the last move stays in sight for a moment, then the card comes
function stageSoon(){const g=G,look=()=>{if(G!==g&&!UI.replaying)return;if(!g.first.card||UI.modal)return;if(G!==g||GX.open||UI.info||GXR.isOpen()||UI.sheet)return setTimeout(look,300);UI.modal='stage';render()};setTimeout(look,T(2600))}
const stageBar=()=>`<span class="st1">Stage ${G.first.stage} of ${FIRSTG.N}: ${STNAME[G.first.stage]}</span><span class="st2">${firstMet(G.first.stage)?'<i class="ok">✓</i> ':''}Goal: ${STGOAL[G.first.stage]}</span>`;
// ---------- the cards ----------
const stRow=(i,b,t)=>`<li><span class="si">${i}</span><span>${b?`<b>${b}</b> `:''}${t}</span></li>`;
const stTile=k=>`<img class="stl" src="media/tile-${k}.webp" alt="">`;
function stageNews(s){const r=esc(P(1).nm);
  if(s===1)return ['',[[pic('icon-coin'),'','Most points win. Coins are points too.'],[pawn('elder')+pawn('merchant')+pawn('builder'),'','Lift a tile’s people. Leave one on each tile you walk.'],[pawn('builder'),'','The last one joins its colour and takes them all away.'],[pic('token-camel-0'),'','Tile empty? Your camel claims it. Its number is your points.']],'The bids are placed already: you paid 1 coin to go first.'];
  if(s===2)return ['The colour you take does its work:',[[pawn('vizier'),'Advisors','stay: 1 point each, and 10 for having more than '+r+'.'],[pawn('elder'),'Sages','stay: 2 points each, or they pay for djinns.'],[pawn('merchant'),'Traders','each take 1 good from the market, free.'],[pawn('builder'),'Masons','each earn 1 coin per blue number in the 3 by 3 around.'],[pawn('assassin'),'Shadows','remove one person nearby, or one that '+r+' keeps.']],'Still true: a tile you leave empty is yours. New: first you bid.'];
  if(s===3)return ['The tile where you end does something too:',[[stTile('oasis'),'Oasis','grows a palm: 3 points for the tile’s owner.'],[stTile('village'),'Hamlet','gets a palace: 5 points for the tile’s owner.'],[stTile('sacred'),'Shrine','sells a djinn for 2 Sages: points, often a power.'],[stTile('small'),'Stall','sells 1 good for 3 coins. A Grand Bazaar: 2 for 6.'],[pic('good-silk'),'Goods:','2 different kinds give 3 points, 3 give 7, 5 give 21.']],'The purple Mystics are no goods: one can replace a Sage.'];
  return ['',[[pic('token-camel-0'),'The end:',`when a last camel is placed, the round is finished.`],[pic('icon-coin'),'Points:','coins, tiles, palms, palaces, people, goods and djinns.'],[pic('tile-oasis'),'Land:','leave a tile empty and your camel holds it.'],[pic('token-camel-1'),'Bidding:','pay more when you want a tile before '+r+'.']],`Short game: ${FIRSTG.CAMELS} camels each, not 11, and it stops after round ${FIRSTG.ROUNDS}.`]}
function stageOpen(){const f=G.first,s=f.stage,[h,rows,note]=stageNews(s),run=!f.card;
  return `<div class="mbox stagec" role="dialog" aria-label="Stage ${s} of ${FIRSTG.N}"><h2>Stage ${s} of ${FIRSTG.N}: ${STNAME[s]}</h2>${h?`<p>${h}</p>`:''}<ul>${rows.map(r=>stRow(...r)).join('')}</ul>${note?`<p class="stn">${note}</p>`:''}<p class="stg"><b>Your goal:</b> ${STGOAL[s]}.</p><div class="acts">${wbtn('stgo',run?'Back to the game':s===FIRSTG.N?'Play on':'Start','go')}${s<FIRSTG.N?wbtn('stskip','I know this: skip'):''}</div></div>`}
const stNum=d=>(d<0?'−':'+')+Math.abs(d),stSum=l=>l.map(([n,d])=>esc(n)+' '+stNum(d)).join(', ')+(l.length>1?' = '+stNum(l.reduce((x,y)=>x+y[1],0)):'')+' points.';
// who leads, and by what
function stageLead(){const a=scoreOf(P(0)),b=scoreOf(P(1)),r=esc(P(1).nm),d=a.total-b.total;if(!d)return `Level: ${a.total} points each.`;
  const top=SCN.filter(([k])=>k!=='total').map(([k,n])=>[(a[k]-b[k])*(d>0?1:-1),n]).sort((x,y)=>y[0]-x[0])[0];return `${d>0?`You lead ${a.total} to ${b.total}`:`${r} leads ${b.total} to ${a.total}`}, most of all with ${top[1].toLowerCase()} (+${top[0]}).`}
function stageDid(s){const f=G.first,p=P(0),q=P(1),r=esc(q.nm),o=[],held=G.board.filter(t=>owner(t)===0);
  if(f.best)o.push([pic('icon-star'),'Your best turn:',stSum(f.best.l)]);
  if(s===1)o.push([pic('token-camel-0'),'',held.length?`You hold ${held.length} tile${held.length>1?'s':''}: ${held.map(t=>t.v).join(' + ')}${held.length>1?' = '+held.reduce((x,t)=>x+t.v,0):''} points.`:'No tile yet. End where all people have one colour.']);
  if(s===2){const c=TRIBES.filter(k=>f.took[k]);if(c.length)o.push([c.map(k=>pawn(k)).join(''),'',`You used ${c.map(k=>nPeople(f.took[k],k)).join(' and ')}.`]);o.push([pawn('vizier'),'',`Advisors: you ${p.vz}, ${r} ${q.vz}. ${p.vz>q.vz?'That gives you 10 extra points.':p.vz===q.vz?'Nobody gets the 10 points.':`${r} gets 10 extra points.`}`])}
  if(s===3){const g=goodsBest(p),n=new Set(p.res).size;o.push(p.dj.length?[pic('icon-djinn'),'',`Your djinn${p.dj.length>1?'s are':' is'} worth ${p.dj.reduce((x,k)=>x+DJ[k].vp,0)} points.`]:[pic('icon-djinn'),'','No djinn yet: end on a Shrine with 2 Sages.']);o.push([pic('icon-basket'),'',p.res.length?`Your ${p.res.length} good${p.res.length>1?'s':''} of ${n} kind${n>1?'s':''}: ${g} point${g>1?'s':''}.`:'No goods yet: Traders and markets bring them.'])}
  return o}
function stageDone(){const s=G.first.stage;return `<div class="mbox stagec done" role="dialog" aria-label="Stage ${s} done"><h2>Stage ${s} done${firstMet(s)?': goal reached':''}</h2><ul>${stageDid(s).map(r=>stRow(...r)).join('')}</ul><p class="stb">${stageLead()}</p><p class="stg"><b>Next:</b> Stage ${s+1} of ${FIRSTG.N}: ${STNAME[s+1]}</p><div class="acts">${wbtn('stnext','Go on','go')}${s+1<FIRSTG.N?wbtn('stover',`I know this: skip stage ${s+1}`):''}</div></div>`}
MODALS.stage=()=>!G||!G.first?'':G.first.card==='done'?stageDone():stageOpen();
// ---------- the one line: a rule when it first matters. null = the table's own line ----------
function firstLine(t,p){const f=G.first;if(!firstOn()||f.card||G.q||UI.pend||UI.sell||UI.mk.length||UI.shot||UI.djp)return null;const stamp=G.phase+G.round+'.'+G.turn;
  const once=(k,x)=>{if(f.told[k]&&f.told[k]!==stamp)return null;f.told[k]=stamp;return x},s=f.stage;
  if(G.phase==='bid')return s!==2?null:G.bidQueue.filter(m=>m.p===0).length<2?once('bid2','Now bid for your second turn. 0 is free.'):once('bid','The numbers are coins: pay more to play earlier.');
  if(G.step==='move'){const w=firstPlan(),mv=G.move;
    if(!mv){if(w)return {claim:'Touch the pulsing tile: you lift all its people.',advisors:'A walk to the yellow Advisors: touch the pulsing tile.',djinn:'A walk to a Shrine, for a djinn: touch the pulsing tile.',goods:'A walk that brings goods: touch the pulsing tile.',hint:`Hint: a walk to the ${COLW[w.c]} ${MPLUR[w.c]}. Touch the pulsing tile.`}[w.k];
      return G.endTrig?once('last','A last camel is down: after this round the game ends.'):s===1?once('free','You choose now. Empty the last tile and it is yours.'):s===2?once('free','You choose now. End among people of another colour.'):s===3?once('free','You choose now. Hint shows you a good way.'):null}
    if(!w)return null;const c=UI.dropAt!=null&&firstDrop(UI.dropAt);if(c)return `Leave the ${COLW[c]} ${MNAME[c]} here.${s===1&&mv.path.length===1?` The ${COLW[w.c]} ${MNAME[w.c]} walks on.`:''}`;
    if(s!==1)return null;if(mv.hand.length===1)return t.text.replace('Touch it to end there.','The last one must join its own colour.');return mv.path.length===1?'Walk to the pulsing tile. One person stays there.':'One more step: again one person stays.'}
  if(s===1&&G.step==='tribe'&&owner(G.board[G.act.tile])===0&&f.now.length)return once('claimed',`Nobody is left there: the ${TILEDEF[G.board[G.act.tile].k].n} is yours, ${G.board[G.act.tile].v} points.`);
  if(G.step==='tribe'&&G.act.color==='assassin')return validMoves(0).some(m=>m.kill)?'Remove one person. Empty a free tile and it is yours.':null;
  if(G.step==='tile'){const k=G.board[G.act.tile].k,tm=validMoves(0).filter(m=>m.act==='tile');if(k==='sacred'&&tm.some(m=>m.dj))return once('sacred',t.text+(UI.mode==='pc'?'':'<small>It gives points, and often a power.</small>'));if((k==='small'||k==='large')&&tm.some(m=>m.take))return once(k,LEARN[k]());return null}
  if(G.step==='sell'&&p.res.length){const k=once('sell','Keep goods: 3 kinds give 7 points, 5 kinds 21.');if(k)return k+(f.now.length?`<small>${stSum(f.now)}</small>`:'')}
  return G.step==='sell'&&f.now.length?`This turn: ${stSum(f.now)}${autoMove()?'':' End your turn.'}`:null}
// ---------- explained later: a little quieter on the table, and a touch says in one line what it is ----------
const STLATER=[['#edges [data-sheet=bids],#bids .stone',2,'Bid path: coins buy an earlier turn.'],['#edges [data-sheet=market],#market .good',3,'Market: different goods score together.'],['#edges [data-sheet=djinns],#djinns .djp',3,'Djinns: points and powers, paid with Sages.'],['#piles .pile',3,'Palms and palaces: extra points on a tile.'],['.mat .gs',3,'Goods and djinns that are won.']];
function firstTouch(b){if(!firstOn())return false;if(b.id==='goal'){UI.modal='stage';render();return true}
  if(b.closest('.lit')||b.dataset.do||b.dataset.card)return false;const x=STLATER.find(([q,s])=>G.first.stage<s&&b.matches(q));if(!x)return false;const say=UI.say;toast(`${x[2]} Stage ${x[1]} explains it.`,b);UI.say=say;return true}
// ---------- the result, row by row ----------
const stWhy=()=>{const w=Object.assign({},STWHY);for(const [d,k] of [['nakhla','palms'],['wazira','advisors'],['hikma','sages'],['majlis','djinns']]){const o=G.pl.find(p=>hasDj(p,d));if(o)w[k]+=`, more with ${DJ[d].n}`}return w};
const STWHY={tiles:'the numbers on your tiles',palms:'3 for each on your tiles',palaces:'5 for each on your tiles',coins:'1 for each',goods:'sets of different kinds',djinns:'the number on each',advisors:'1 each, 10 for having more',sages:'2 for each'};
function firstOver(){stDone(1);const won=G.over.win.includes(0),tie=G.over.win.length>1;
  return `<div class="mbox over first"><h2>${tie?'You share the win!':won?'You win your first game!':`${esc(G.winner)} wins this one.`}</h2><p>${decided()}</p>${scoreTable(stWhy())}<div class="acts">${wbtn('stfull','Play the full game <small>11 camels each</small>','go')}${wbtn('first','First game again')}${wbtn('close','Look at the table','quiet')}</div></div>`}
// ---------- buttons ----------
function stageDo(a){const f=G&&G.first,go=()=>{UI.modal='stage';save();render()};switch(a){
  case 'first':firstStart();return true;
  case 'stfull':beginGame({seats:['human','ai'],lv:['normal','easy'],ex:{}});return true;
  case 'stgo':if(f)f.card=null;UI.modal=null;save();render();schedule();return true;
  case 'stskip':case 'stnext':if(f)firstGoto(f.stage+1);go();return true;
  case 'stover':firstGoto(f.stage+2);go();return true}return false}
