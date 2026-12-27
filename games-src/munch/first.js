// ---------- the first game: one real game to level 6 against two easy rivals, told in four stages ----------
// Rules are the engine's own (G.top = 6 is the journey's switch for a shorter game). Fixed here: the deal, the first doors and treasures, and what the rivals hold back until it is explained.
// All of it lives in G.fg, so undo, the rivals' replay and "go on later" carry it along. Saved under its own key: a normal saved game stays as it is.
const FG=(()=>{
  const KEY='dkd_first4',LAST=4,TOP=6,NAME=['','Win a fight','An empty room','Rivals meddle','The last level'];
  const HANDS=[['stompy','bucket','rascal','elf','cizzy','toads','pony','hexlvl'],['blazing','pole','gooey','antler','furious','genius','dwarf','mixed'],['headband','title','kneecaps','garlic','mirrors','uninvited','double','loophole']];
  const DOORS={1:[['nerd','sirens'],['imp','hexid'],['hexsock','ficus']],2:[['primordial','halfling'],['ficus','hexid'],['pyramid','hexgust']],3:[['troll','sniffer'],['rattle','hexrust'],['hexgust','hellmouse']],4:[['skygrif','poser','sirens','pyramid'],[],[]]};
  const LOOT={1:['rod','swash'],2:['sour','jerkin'],3:['fizz','balloons','dart','tapsword'],4:[]};
  const PLAIN=['sneakers','grater','zaphat','cloak','longbow','mace'];   // what the rivals find before the last stage: nothing that jumps ahead
  let making=0,undo=[],ring='';
  const on=()=>!!(G&&G.fg),fg=()=>G.fg,nm=i=>P(i).nm.split(/[ ,]/)[0],me=()=>P(0),lead=()=>G.pl.slice(1).sort((a,b)=>b.lvl-a.lvl)[0];
  const put=(k,v)=>{try{v==null?localStorage.removeItem(k):localStorage.setItem(k,v)}catch(e){}};
  const saved=()=>{try{const g=JSON.parse(localStorage.getItem(KEY));return g&&g.fg&&g.pl&&!g.winner?g:null}catch(e){return null}};
  const isDone=()=>{try{return localStorage.getItem(KEY+'_done')==='1'}catch(e){return false}};
  const fresh=s=>({s,t:0,n:{},card:'open'});
  // take a card by key out of a deck or discard pile and lay it on top of its deck
  function top(k){for(const [z,d] of [['door','door'],['tr','tr'],['dd','door'],['td','tr']]){const i=G[z].findIndex(id=>G.C[id]===k);if(i>=0){const id=G[z].splice(i,1)[0];G[d].push(id);return true}}return false}
  function deal(){const ex=DEFEX,lv=UI.lvl,names=UI.names;making=1;
    try{DEFEX={};UI.names=null;UI.lvl='normal';newGame('F',3);
      G.pl.forEach(p=>p.hand.splice(0).concat(p.eq.splice(0).map(e=>e.id)).forEach(id=>G[cd(id).d==='door'?'door':'tr'].push(id)));
      G.dd.splice(0).forEach(id=>G.door.push(id));G.td.splice(0).forEach(id=>G.tr.push(id));shuffle(G.door);shuffle(G.tr);
      HANDS.forEach((ks,i)=>ks.forEach(k=>{if(!top(k))throw new Error('first game: no '+k);P(i).hand.push(G[DEF[k].d==='door'?'door':'tr'].pop())}));
      G.pl.forEach(p=>{p.lvl=1;p.race=[];p.cls=[];p.curse=[]});G.top=TOP;G.log=[];G.ln=0;G.winner=null;
      // the rivals dress first, unseen; I dress on my own turn (allowed there too), so nothing stands between me and the first door
      G.phase='setup';G.active=0;G.first=0;G.setupOrd=[1,2];G.setupI=0;PB.sim=1;
      for(let k=0;k<80&&G.phase==='setup';k++){const s=sideToAct();performMove(aiMove(s),s)}
      G.fg=Object.assign(fresh(1),{lv:[]});G.learn=false}
    finally{PB.sim=0;making=0;DEFEX=ex;UI.lvl=lv;UI.names=names}}
  function enter(){p2Reset();undo=[];ring='';UI.pass=null;UI.lastSeat=-1;UI.menu=UI.zoom=UI.sell=null;BF.pick=null;BF.ask=null;BF.snap=null;UI.cmp=null;UI.goalGid=G.gid;UI.pause=false;clearTimeout(aiTimer);aiTimer=null;refresh()}
  function start(){G=null;deal();enter()}
  function resume(){const g=saved();if(!g)return start();G=g;enter()}
  function full(){const ex=DEFEX;put(KEY,null);G=null;UI.lvl='easy';UI.mode='F';p2Reset();try{DEFEX={};newGame('F',UI.n||DEFN)}finally{DEFEX=ex}}   // the cards just learned: the base box; the chosen boxes come with the next game from the title

  // ---- what happened: levels with their reasons, and what I did in this stage ----
  function whyLv(i,up,n0){for(const l of G.log){if(l.n<=n0)break;let m;
      if(up){if(l.s!==i)continue;if(m=l.t.match(/plays (.+?): go(?:es)? up/))return m[1];if(/ sells /.test(l.t))return 'sold items';if(m=l.t.match(/defeats (.+?)(?: with | \(|!)/))return 'beat '+m[1]}
      else if(m=l.t.match(/(?:curses .+?|hit by a curse): ([^.]+)\./)||l.t.match(/Mishap from ([^.]+)\./))return m[1]}
    return up?'a card':'a loss'}
  const over=()=>{const f=fg(),n=f.n;return f.s<LAST&&f.t>0&&(met()||f.t>1)};
  const met=()=>{const f=fg(),n=f.n;return f.s===2?!!n.up:f.s===LAST?G.winner==='P1':!!n.win};
  function watch(m,seat){const f=fg(),b=f.b;delete f.b;if(!b)return;const n=f.n;
    G.pl.forEach((p,i)=>{if(p.lvl===b.lv[i])return;const w=whyLv(i,p.lvl>b.lv[i],b.ln);f.lv.push([i,p.lvl,w,p.lvl>b.lv[i]?1:0]);if(!i&&p.lvl>b.lv[i])n.up=(n.up||0)+1});
    if(G.out&&G.out.who===0&&G.out.won&&!b.out){n.win=G.out.mons[0];n.lvl=G.out.mlvl;if(G.out.help>=0)n.help=nm(G.out.help)}
    if(seat===0){if(m.act==='sell')n.sold=1;if(m.act==='loot')n.loot=1;if(m.act==='trouble')n.own=1;if(m.act==='run')n.ran=1;if(m.act==='play'&&cd(+m.card).t==='curse')n.curse=cname(+m.card)}
    else if(G.cb&&G.cb.who===0&&m.act==='play'&&cd(+m.card).t==='enh')n.med=[nm(seat),cd(+m.card).b];if(seat&&G.cb&&G.cb.who===0&&m.act==='play')G.cb.fgm=1;if(!seat&&G.cb&&G.cb.who!==0&&m.act==='play')n.mine=cname(+m.card);
    if(G.turn!==b.turn&&G.active===0){f.t++;if(over())f.card='end'}}
  {const _d=doMove;doMove=function(m,seat){if(!on()||making||PB.sim)return _d.apply(this,arguments);
    const f=fg(),s=seat===undefined?sideToAct():seat;f.b={lv:G.pl.map(p=>p.lvl),ln:G.ln||0,out:!!G.out&&G.out.turn===G.turn&&G.out.won,turn:G.turn};
    if(m.act==='kick'){const k=DOORS[f.s][s][f.t];if(k)top(k)}
    if(m.act==='trouble')delete G.out;
    if(G.cb&&G.cb.who===0&&!f.n.loot0&&(m.act==='fight'||m.act==='pass')){LOOT[f.s].slice().reverse().forEach(top)}
    if(G.cb&&G.cb.who!==0&&f.s<LAST&&(m.act==='fight'||m.act==='pass'))PLAIN.forEach(top);
    const r=_d.apply(this,arguments);if(r&&r.success)watch(m,s);else delete f.b;if(r&&r.success&&f.n.win)f.n.loot0=1;return r}}
  // the rivals: the game's own computer; what a stage has not explained yet they do not do to me
  {const _a=aiMove;aiMove=function(s){if(on()&&!making&&s===2&&G.q&&G.q.kind==='help'&&fg().s<LAST&&G.cb&&G.cb.who===0&&G.q.n>0&&sideStr(G.cb)+pStr(P(2))>monStr(G.cb))return {act:'opt',opt:'yes'};
    if(!on()||making||PB.sim||s===0)return _a.apply(this,arguments);
    const f=fg(),vm=validMoves(s),by=a=>vm.find(m=>m.act===a),p=P(s),mine=G.cb&&G.cb.who===0;
    if(!G.q&&G.phase==='combat'&&G.cb.stage==='others'&&mine&&s!==G.cb.help){if(f.s<3||G.cb.fgm||f.s===LAST&&f.t>1||f.s===3&&(f.n.med||G.cb.help>=0))return by('pass');   // one rival card a fight; a long last stage gets easier
      const b=vm.find(m=>m.act==='play'&&['furious','genius'].includes(G.C[m.card])&&m.tgt===0);if(b&&f.s===3)return b}
    if(!G.q&&G.phase==='window'&&f.s<LAST)return by('pass');
    p.lv=f.s===LAST&&G.active===s?'easy':'normal';const m=_a.apply(this,arguments);
    if(m&&f.s<LAST&&!mine&&(m.act==='sell'||m.act==='trouble'||m.act==='play'&&m.tgt===0&&cd(m.card).t!=='enh'))return by('kick')||by('loot')||by('end')||by('pass')||m;
    return m}}
  {const _r=refresh;refresh=function(){if(making)return;if(!on())return _r.apply(this,arguments);
    if(!G.winner)autoPass();if(G.winner){put(KEY,null);put(KEY+'_done','1')}else put(KEY,JSON.stringify(G));render();schedule();sounds()}}
  {const _p=autoPass;autoPass=function(){_p.apply(this,arguments);if(!on()||fg().s>2)return;
    for(let k=0;k<8&&!G.winner&&!G.q&&sideToAct()===0&&(G.phase==='window'||G.phase==='combat'&&G.cb.stage==='others'&&G.cb.who!==0);k++)if(!performMove({act:'pass'},0).success)return}}
  {const _s=schedule;schedule=function(){if(on()&&document.getElementById('fgcard'))return;return _s.apply(this,arguments)}}
  // undo: every move of my own turn, back to its start
  {const _u=uiAct;uiAct=function(m){if(!on())return _u.apply(this,arguments);const live=!PB.cur&&!PB.q.length,b=live?JSON.stringify(G):'',t=G.turn;const r=_u.apply(this,arguments);
    if(on()){if(G.turn!==t)undo=[];else if(b&&b!==JSON.stringify(G))undo.push(b)}drawUndo();return r}}
  function back(){if(!undo.length||BF.kicking)return;const r=document.getElementById('bfrev');if(r)r.remove();bfHold(0);p2Reset();clearTimeout(aiTimer);aiTimer=null;G=JSON.parse(undo.pop());BF.snap=null;BF.pick=null;BF.ask=null;UI.sell=null;UI.fx=[];UI.toast=null;UI.autoNote=null;UI.hold=0;UI.ln=G.ln;refresh()}
  function drawUndo(){let b=document.getElementById('fgundo');if(!b){b=document.createElement('button');b.id='fgundo';b.type='button';b.className='gx-ibtn';b.title='Undo';b.setAttribute('aria-label','Undo my last move');b.innerHTML='<svg class="ic" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M9 5 4 10l5 5M4 10h10a5 5 0 0 1 0 10h-4"/></svg>';b.onclick=()=>undo.length?back():rdTip(b,'Nothing to undo yet this turn.');const x=document.getElementById('bulbbtn');x.parentNode.insertBefore(b,x)}b.classList.toggle('off',!undo.length)}

  // ---- the one line: a rule when it first matters, with the thing itself ringed: [text, selector] ----
  const cardSel=id=>`.mine .hand [data-card="${id}"]`,has=k=>me().hand.find(id=>G.C[id]===k),of=f=>me().hand.filter(id=>f(cd(id),id));
  const wearable=()=>of((c,id)=>c.t==='item'&&!equipWhy(me(),id)&&!bigWhy(me(),id)&&(c.b||c.run));
  function due(){if(!on()||G.winner||G.q||sideToAct()!==0)return null;const f=fg(),n=f.n,s=f.s,cb=G.cb,vm=validMoves(0),w=wearable(),door='.bfdoor[data-a="bfkick"]';
    const cls=of(c=>c.t==='class'&&!me().cls.length)[0],potM=G.cb&&vm.find(m=>m.act==='play'&&m.card!=null&&(cd(m.card).b>0&&cd(m.card).t==='oneshot'&&m.tgt==='p'||cd(m.card).b<0&&cd(m.card).t==='enh')),pot=potM?potM.card:null;
    if(UI.sell){const r=has('rod');return UI.sell.length?['Sell for 1,000 gold or more: one level.','.sellbar .btn.primary']:['Tap items worth 1,000 gold together.',r!=null?cardSel(r):'']}
    if(G.phase==='main'){
      if(s===1&&w.length)return me().eq.length?['Wear the rest too: more strength wins fights.','']:['Tap an item, then your hero: it adds strength.',cardSel(w[0])];
      if(s===2&&has('rod')!=null&&vm.some(m=>m.act==='sell'))return ['Sell the Rod (1,100 gold) and go up a level.','#prompt [data-a="sellmode"]'];
      const c=s===3&&!n.curse?has('hexlvl'):null;if(c!=null&&lead().lvl>1)return [`Curse ${nm(lead().i)} down a level, or kick the door.`,cardSel(c)];
      if(cls!=null)return [`Play the ${cname(cls)}: ${G.C[cls]==='warrior'?'you then win ties.':'it gives you a power.'}`,f.t?'':cardSel(cls)];
      if(w.length)return ['New items first, then kick the door.',''];
      return [s===1?'Kick the door: a monster behind it means a fight.':s===LAST?'Kick the door: a monster can win you the game.':'Kick the door: monster, curse or a card.',s===1?door:'']}
    if(G.phase==='after'){const t=vm.filter(m=>m.act==='trouble');return cls!=null&&s===2?[`Your ${cname(cls)} is a class. Play it: you then win ties.`,cardSel(cls)]:t.length?['No monster: fight one from your hand, or loot.',n.own?'':cardSel(t.sort((a,b)=>cd(b.card).lvl-cd(a.card).lvl)[0].card)]:['No monster here. Loot the room: one free card.','']}
    if(G.phase==='combat'&&cb.who===0&&cb.stage==='act'){const a=sideStr(cb),b=monStr(cb),ask=vm.some(m=>m.act==='ask'),helper=Math.max(0,...G.pl.slice(1).map(pStr))+a>b;
      if(winning(cb)&&winThreat(cb))return [`${a} against ${b}: win this and you win the game!`,''];
      if(winning(cb))return [`${a} against ${b}: ${a===b?'Warriors win ties':'you win'}. Tap Fight.`,s===1?'.fbtns .fightb':''];
      if(s===1&&pot!=null)return a===b?[`${a} against ${b}: a tie loses. Add your potion.`,cardSel(pot)]:[`${a} against ${b}: too weak. Add your potion.`,cardSel(pot)];
      if(n.med&&s===3)return [`${n.med[0]} added ${n.med[1]}! ${ask&&helper?'Ask a rival for help, or run.':'Add cards, or run.'}`,ask&&helper?'.fbtns .helpb':''];
      return [`${a} against ${b}: ${pot!=null?`add potions${ask&&helper&&s<LAST?', get help':''}, or run`:ask&&helper&&s<LAST?'too weak. Get help, or run':'too weak. Run'}.`,'']}
    if(G.phase==='post')return w.length?['Wear your new items, then end your turn.','']:cls!=null?[`Play the ${cname(cls)}: it gives you a power.`,'']:[me().hand.length>handLimit(me())?`End your turn, then give cards away: keep ${handLimit(me())}.`:'Done. End your turn: the rivals play.',s===1?'#prompt [data-mv*="end"]':''];
    if((G.phase==='combat'||G.phase==='window')&&G.active!==0)return [G.cb?`${nm(cb.who)}: ${sideStr(cb)} against ${monStr(cb)}. Meddle with a card, or not.`:`${nm(G.active)} is at the door. Curse them, or not.`,''];
    return null}
  {const _n=bfNow;bfNow=function(m){const d=on()&&BF.pick==null&&!PB.cur?due():null;return d?d[0]:_n.apply(this,arguments)}}
  {const _m=bfMark;bfMark=function(){const r=_m.apply(this,arguments);if(on()||document.querySelector('.fgpoint'))point();return r}}
  function point(){document.querySelectorAll('.fgpoint').forEach(e=>e.classList.remove('fgpoint'));if(!on()||BF.pick!=null||BF.ask||PB.cur||document.getElementById('fgcard'))return;const d=due(),e=d&&d[1]&&document.querySelector(d[1]);if(!e){ring='';return}e.classList.add('fgpoint');ring=d[1];const h=e.closest('.hand');if(h)setTimeout(()=>{const c=document.querySelector('.fgpoint'),q=c&&c.closest('.hand')&&c.getBoundingClientRect(),v=h.isConnected&&h.getBoundingClientRect();if(q&&v&&(q.left<v.left-4||q.right>v.right+4))dkReveal(c)},90)}
  // not explained yet: no glow, but it can be played and a touch says what it is
  {const _g=bfNoGlow;bfNoGlow=function(m,id){return on()&&(fg().s<3&&cd(id).t==='curse'||cd(id).sp==='dowse')||_g.apply(this,arguments)}}
  function tell(id){const c=cd(id),p=me(),s=fg().s,later=(k,t)=>t+(s<k?` Stage ${k} explains it.`:''),can=bfMoves(0,id).length;
    if(can)return c.t==='curse'&&s<3?later(3,'A curse: it takes something from a rival.'):'';
    if(!p.hand.includes(id))return '';
    if(c.t==='monster')return later(2,'Your own monster: fight it when a room is empty.');
    if(c.t==='oneshot')return c.sp==='dowse'?later(2,'No discards to search. It sells for 1,100 gold.'):'A potion: play it in a fight.';
    if(c.t==='enh')return later(3,'Makes a monster stronger: play it in a rival’s fight.');
    if(c.t==='class'||c.t==='race')return `You already have a ${c.t}.`;
    if(c.t==='item'){const w=equipWhy(p,id)||bigWhy(p,id);return w&&G.phase!=='combat'?`Not now: ${w}.`:'Items go on before or after a fight.'}
    return ''}
  let told=null;
  document.addEventListener('click',e=>{if(!on()||UI.sell||PB.cur||G.winner)return;const c=e.target.closest&&e.target.closest('.mine .hand [data-card]');if(!c)return;const id=+c.dataset.card,t=tell(id);if(!t)return;
    const can=bfMoves(0,id).length;if(!can&&told&&told.id===id&&Date.now()-told.at<3000)return;   // a second tap opens the whole card
    if(can&&BF.pick!==id)return;told={id,at:Date.now()};if(!can){e.stopPropagation();e.preventDefault()}rdTip(c,t)},true);

  // ---- the bar: the stage, and under it the order of a turn with the step I am in ----
  function chip(){const c=document.getElementById('phchip');if(!c)return;const f=fg(),mine=G.active===0&&!PB.cur||PB.cur&&G.active===0,q=G.phase,at=q==='main'||q==='window'?(wearable().length?0:1):q==='combat'||q==='after'?2:3;
    const two=G.winner?'Game over':mine?['Gear','Door','Fight','End'].map((x,i)=>i===at?`<b>${x}</b>`:x).join(' › '):`${esc(nm(G.active))}’s turn${PB.cur?' · tap to skip':''}`;
    const h=`<span class="fgs">Stage ${f.s} of ${LAST}: ${NAME[f.s]}</span><span class="fgt">${two}</span>`;if(c.innerHTML!==h)c.innerHTML=h;c.classList.toggle('p2skip',!!PB.cur)}
  {const _c=PH.chip1;PH.chip1=function(){if(!on())return _c.apply(this,arguments);chip()}}

  // ---- the cards of a stage ----
  const NEWS=s=>s===1?[`First to level ${TOP} wins this game. The full game goes to 10.`,'Your turn: put on gear, kick the door, fight, end.','More strength than the monster wins: a level and treasure.']:
    s===2?['No monster behind the door? The card is yours. A curse hits you.','Then fight a monster from your hand, or loot a free card.','Sell items worth 1,000 gold: one level.','Keep 5 cards at the end. Extras go to the lowest hero.']:
    s===3?['After you tap Fight, a rival may make your monster stronger.','Too weak? One rival can help you, for some of the treasure.',`Or run: roll ${Math.max(2,R.RUN-runMod(me(),null,null))} or more. Caught, the monster hurts you.`,'Curses work on any hero.']:
    [`Sales and level cards stop at level ${TOP-1}.`,`Level ${TOP} comes only from a beaten monster.`,'Nobody helps you to win. Expect rivals to meddle.'];
  const GOAL=s=>['','Beat the monster behind your first door.','Go up a level without a monster at the door.','Beat a big monster, alone or with help.',`Reach level ${TOP} before ${nm(1)} and ${nm(2)}.`][s];
  function did(){const f=fg(),n=f.n,o=[],a=x=>x&&o.push(x),L=f.lv.filter(l=>l[0]===0&&l[3]);
    if(f.s===2){a(n.sold&&'You sold items for a level.');a(n.own&&n.win&&`You picked a fight with ${n.win} and won.`);a(n.loot&&'You looted the room: one free door card.');a(!n.up&&'No new level yet. You still can sell or pick a fight.')}
    else{a(n.win?`You beat ${n.win}${n.help?` with ${n.help}’s help`:''}: a level and treasure.`:n.ran?'You ran. No level, but the next door is yours.':'No fight won yet. The next door is yours.');a(n.med&&`${n.med[0]} added ${n.med[1]} to your monster. You may do that too.`);a(n.mine&&`You meddled in a rival’s fight with ${n.mine}.`);a(n.curse&&`Your curse ${n.curse} hit a rival.`)}
    return o}
  const levels=()=>G.pl.map((p,i)=>`<li><b>${p.lvl}</b> ${i?esc(nm(i)):'You'}</li>`).join('');
  function card(){if(document.getElementById('fgcard'))return;const f=fg(),end=f.card==='end',s=f.s,o=document.createElement('div');o.id='fgcard';o.setAttribute('role','dialog');o.setAttribute('aria-label',`Stage ${s} of ${LAST}`);
    const li=l=>`<ul>${l.map(t=>`<li>${esc(t)}</li>`).join('')}</ul>`,bt=(a,t,c)=>`<button class="btn ${c||''}" type="button" data-fg="${a}">${t}</button>`;
    o.innerHTML=`<div class="dkg paper">`+(end?`<p class="fgk">Stage ${s} done</p><p class="fgh">${NAME[s]}</p>${li(did())}<ol class="fglv" aria-label="Levels now">${levels()}</ol><p class="fgg">Next: <b>Stage ${s+1} of ${LAST}: ${NAME[s+1]}</b></p>${bt('next','Go on','primary')}`:
      `<p class="fgk">Stage ${s} of ${LAST}</p><p class="fgh">${NAME[s]}</p>${li(NEWS(s))}<p class="fgg"><b>Your goal:</b> ${esc(GOAL(s))}</p>${bt('go',s===LAST?'Play on':'Start','primary')}${s<LAST?bt('skip','I know this: skip this stage'):''}`)+'</div>';
    document.body.appendChild(o);point();const b=o.querySelector('button');try{b.focus({preventScroll:true})}catch(e){}
    o.addEventListener('click',e=>{const x=e.target.closest('[data-fg]');if(!x||!on())return;const g=fg(),lv=g.lv;
      if(x.dataset.fg==='go')g.card=null;else G.fg=Object.assign(fresh(s+1),{lv});undo=[];o.remove();BF.eat=Date.now()+350;refresh()})}
  function maybe(){if(!on()||G.winner||!fg().card||document.getElementById('fgcard'))return;if(PB.cur||PB.q.length||BF.kicking||document.getElementById('bfrev')||sideToAct()!==0||G.phase!=='main')return;card()}
  // the end: each level and where it came from, then the full game
  {const _e=endHTML;endHTML=function(){if(!on())return _e.apply(this,arguments);const won=G.winner==='P1',w=P(+G.winner.slice(1)-1),L=fg().lv.filter(l=>l[0]===0);
    const row=l=>`<li><b>${l[1]}</b> ${l[3]?'':'down: '}${esc(l[2])}</li>`;
    return `<div class="dlg paper end fgend">${dkPortrait(w.nm,'winp')}<h2 class="end-head">${won?'You win!':esc(nm(w.i))+' wins'}</h2><p class="end-by">${won?'You are':esc(nm(w.i))+' is'} first on level ${TOP}. ${G.pl.filter(p=>p!==w).map(p=>`${p.i?esc(nm(p.i)):'You'}: ${p.lvl}`).join(', ')}.</p>
      <h3>Your levels, one by one</h3><ol class="fgrows"><li><b>1</b> everybody starts here</li>${L.map(row).join('')}</ol><p class="fgfull">The full game is the same, up to level 10. It starts with the base box; more boxes are on the title.</p>
      <div class="acts end-acts"><button class="btn primary" data-fgt="full">Play the full game</button><button class="btn" data-fgt="start">First game again</button><button class="btn" data-a="new">Menu</button></div></div>`}}
  // the title: the first button; the old lessons move to the menu as practice
  {const _s=startHTML;startHTML=function(){const h=_s.apply(this,arguments),g=saved();if(UI.quick===true||UI.mode==='net')return h;
    const les=(h.match(/<button[^>]*data-lessons[\s\S]*?<\/button>/)||[''])[0].replace(/<small[\s\S]*?<\/small>/,'').replace('class="btn','class="fgles btn');return h.replace(/<button[^>]*data-lessons[\s\S]*?<\/button>/g,'').replace(/<\/div>\s*$/,les+'</div>').replace(/(<p class="tagline">[\s\S]*?<\/p>)/,`$1<button class="btn ${isDone()?'qrow':'primary bigb'} fgbtn" type="button" data-fgt="${g?'resume':'start'}">First game: ${g?'go on':'learn in 4 stages'}<small class="qsum">${g?`Stage ${g.fg.s} of ${LAST}: ${NAME[g.fg.s]}`:'New here? A short real game'}</small></button>`)}}
  document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-fgt]');if(!b)return;e.stopPropagation();({start,resume,full})[b.dataset.fgt]()},true);
  {const _r=render;render=function(){const r=_r.apply(this,arguments),h=document.documentElement;h.classList.toggle('fg',on());if(!on()){const c=document.getElementById('fgcard');if(c)c.remove();return r}drawUndo();chip();maybe();return r}}
  setInterval(maybe,250);   // a door still opening or a replay holds the card back; this shows it as soon as they are gone
  if(!G)render();
  return {start,resume,full,saved,due,over,back,STAGES:LAST}})();
