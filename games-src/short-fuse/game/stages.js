// ===================== stages.js: the first game on the page: four visible stages on one real bomb =====================
// Its cards, the one line, the ring, undo, "I know this", going on later. Deal and crew: first.js. UI.first is set while it runs; all other games never see it.
const FG=(function(){
  const F=FIRST,KEY='sf_first',NAME=['','First cut','Work out a wire','Gear and yellow','Finish the bomb'],GOAL=['','Cut your first pair','Cut a wire with no token','Cut the yellow pair',''];
  let card=null,hist=[],now=null,zk='';
  const on=()=>!!(UI.first&&G&&G.mission===F.N),st=()=>UI.first?UI.first.stage:0;
  const pl=(n,w)=>n+' '+w+(n===1?'':'s'),Who=s=>nm(s)+"'s",word=v=>v==='Y'?'yellow':String(v);
  const left=()=>wires()-wires(x=>x.cut);
  const fresh=s=>({stage:s,turns:0,n:{},told:UI.first?UI.first.told:{},missed:UI.first?UI.first.missed:0,sum:UI.first?UI.first.sum:{}});
  const saved=()=>{const s=lsGet(KEY,null);return s&&s.G&&s.G.st&&!s.G.over&&s.f&&s.f.stage>=1&&s.f.stage<=F.STAGES?s:null};
  const done=()=>!!lsGet(KEY+'_done',0);
  function store(){if(on()&&!G.over)lsSet(KEY,{f:UI.first,G})}
  function calm(){clearTimeout(UI.aiT);UI.aiT=null;UI.aiFn=null;UI.sel=null;UI.wwk=null;UI.offChecked=null;UI.aiNotBefore=0;TBL.sayT=0;TBL.hot=TBL.chg=null;UI.campDone=0}
  function begin(s){try{GX.close()}catch(e){}endLesson();UI.first=null;kitReset();calm();UI.started=false;UI.rt=false;UI.prev=null;UI.camp=null;UI.brief=null;UI.pause=false;UI.lastPrompt=null;UI.ghost={info:0,turn:0};UI.zoom=null;hist=[];zk='';
    F.mission();UI.sim=1;try{if(s)G=s.G;else F.deal()}finally{UI.sim=0}
    UI.first=s?s.f:fresh(1);UI.holder=0;UI.started=true;lsSet('sf_played',1);hideStart();if(window.GXW)try{GXW.eval()}catch(e){}UI.prev=snap();musicStart();
    if(s&&s.f.end)stageEnd();else openCard()}
  function start(){lsSet(KEY,null);begin(null)}
  function resume(){begin(saved())}
  function leave(){if(!UI.first)return;UI.first=null;document.documentElement.dataset.first='';hist=[];now=null;shut();calm()}
  function full(){lsSet(KEY,null);lsSet(KEY+'_done',1);leave();UI.setup=Object.assign(defaultSetup(),{job:4,np:3,seats:['human','ai','ai','ai','ai']});startJob(Object.assign({},UI.setup,{captain:0}))}
  // ---------- what I did, and the way back ----------
  const mark=()=>JSON.stringify({f:UI.first,G});
  function mine(m,before,dial0){const f=UI.first,n=f.n;const x=before;
    if(m.a==='dual'||m.a==='solo'||m.a==='reveal')f.turns++;
    if(m.a==='solo'){n.solo=(n.solo||0)+1;f.told.solo=1}
    if(m.a==='dual'){if(m.tool)n.probe=1;if(x.hit){n.hit=(n.hit||0)+1;if(m.v==='Y')n.yellow=1;else if(!x.tok)n.blind=x.name}else n.miss=(n.miss||0)+1}
    if(m.a==='eq'){n.gear=EQUIP[m.id].n;if(G.dial>dial0)n.back=1}
    if(now&&now.k)f.told[now.k]=1}
  function undo(){const u=hist.pop();if(!u)return;const s=JSON.parse(u);calm();shut();G=s.G;UI.first=s.f;UI.prev=snap();sfx('click');refresh()}
  // ---------- the one line: a rule when it first matters, the thing itself ringed ----------
  const tok=x=>x.tok.find(t=>t.t==='n'||t.t==='y');
  function crewW(V){const o=[];for(const s of V.stands)if(!s.mine)s.slots.forEach((x,k)=>{if(!x.cut)o.push({x,k,si:s.i,who:s.owner,t:tok(x)})});return o}
  const ended=()=>!G.over&&!G.q&&decider()===0&&F.over(UI.first);   // the stage is over: its card comes as soon as the caption is read
  function due(V){if(ended())return null;const f=UI.first,s=st(),sel=UI.sel,say=(k,t,us,o)=>Object.assign({k,t,us:us||[]},o);
    if(V.q&&V.q.who===0){if(V.q.kind!=='infoStd')return null;const w=V.stands.filter(q=>q.mine).flatMap(q=>q.slots).find(x=>x.v===F.SHOW);return say('show','Show the crew one wire to match. Tap your '+F.SHOW+'.',w?[w.u]:[])}
    if(!V.legal||decider()!==0||V.q||s>F.LAST&&f.told.probe)return null;
    const held=heldVals(0),W=crewW(V),my=v=>V.stands.filter(q=>q.mine).flatMap(q=>q.slots).filter(x=>!x.cut&&x.v===v).map(x=>x.u);
    if(sel){   // the second tap: my own wire that answers the ringed one
      if(sel.mode!=='dual'||sel.tool||sel.two||!sel.tg.length||sel.v!=null||s>F.LAST)return null;
      const w=W.find(q=>q.si===sel.tg[0].st&&q.k===sel.tg[0].k);if(!w)return null;const r=factRead(V,w.si,w.k),one=r.vals.length===1?UNCODE(r.vals[0]):null;
      if(one!=null&&held[one]){if(one==='Y')return say(null,'Tap your yellow: yellow matches only yellow.',my('Y').slice(0,1));return say(null,s===1?`Tap your ${one}: the same number cuts both wires.`:`Tap your ${one}.`,my(one).slice(0,1))}
      return say(null,`This wire can be ${factList(r.vals)}. Tap yours.`,[])}
    if(s===1){const w=W.find(q=>q.t&&held[q.t.v]);return w?say(null,`${Who(w.who)} token says ${w.t.v} and you hold one. Tap ${Who(w.who)} ${w.t.v}.`,[w.x.u]):null}
    if(s===3){
      const r=G.eq.find(e=>e.id==='eq6');if(r&&r.st==='ready'&&G.dial<3&&!f.n.gear)return say(null,'The fuse lost a step. Tap Rewind to win it back.',[],{el:'#gear [data-eq="eq6"]'});
      if(F.yLeft()&&held.Y){const y=W.find(q=>q.t&&(q.t.t==='y'||q.t.v==='Y'));return y?say(null,`${Who(y.who)} wire is yellow, and you hold a yellow. Tap it.`,[y.x.u]):say('ypos','Yellow 4.1 sits right after the 4s. Which wire fits?',[],{el:'#gear .mk'})}
      const d=W.filter(q=>factRead(V,q.si,q.k).vals.includes(14));if(d.length&&!f.told.red)return say('red','Red 5.5 sits between 5 and 6. Stay off the ringed wires.',d.map(q=>q.x.u),{bad:1})}
    const sure=W.filter(q=>!q.t).map(q=>({q,r:factRead(V,q.si,q.k)})).filter(z=>z.r.vals.length===1&&held[UNCODE(z.r.vals[0])]&&z.r.vals[0]!==13)[0];
    if(s===2&&!f.n.blind&&sure){const v=sure.r.vals[0],w=Who(sure.q.who),r=sure.r;return say(null,r.l&&r.l.v===V.blueMax?`Right of ${w} ${v} only ${v} fits: numbers end there. Tap it.`:`${clWhere(r,w).replace(/^./,c=>c.toUpperCase())}: only ${v} fits. Tap it.`,[sure.q.x.u])}
    if(!f.told.solo&&s>1&&V.legal.solo.length){const v=V.legal.solo[0].v,us=my(v);return say('solo',`You hold all the ${word(v)}s left. Tap one: no risk, no partner.`,us)}
    if(s===2&&!f.told.near){const z=W.filter(q=>!q.t).map(q=>({q,r:factRead(V,q.si,q.k)})).filter(z=>z.r.l&&z.r.r&&!z.r.vals.includes(14)&&z.r.vals.some(c=>held[UNCODE(c)])).sort((a,b)=>a.r.vals.length-b.r.vals.length)[0];
      if(z&&z.r.vals.length<=4)return say('near',`${clWhere(z.r,Who(z.q.who)).replace(/^./,c=>c.toUpperCase())}: ${factList(z.r.vals)}. You choose.`,[z.q.x.u])}
    if(s>F.LAST&&!f.told.probe&&!sure&&!V.legal.solo.length&&!W.some(q=>q.t&&held[q.t.v])&&V.legal.tools.dd)return say('probe','No sure wire? Twin Probe tests two at once, once a job.',[],{el:'#mine [data-chip]:not(.x)'});
    return null}
  function ring(){document.documentElement.dataset.first=st();document.querySelectorAll('.fgring,.fgbad').forEach(e=>e.classList.remove('fgring','fgbad'));if(!on()||!now||card||Date.now()<TBL.sayT)return;
    for(const u of now.us){const e=tileEl(u);if(e)e.classList.add(now.bad?'fgbad':'fgring')}const e=now.el&&document.querySelector(now.el);if(e)e.classList.add('fgring')}
  // ---------- what is explained later: one line on the first touch ----------
  const LATER=[['#gear .eqk',3,'gear','Gear: opens when two wires of its number are cut.'],['#gear .mk',3,'mk','Where the red and yellow wires sit in the row.'],['#mine [data-chip]:not(.x):not(.fgundo)',4,'dd','Twin Probe: points at two wires at once, once a job.'],
    ['#fuse',9,'','Each wrong guess burns a step. At 0: boom.'],['#cutc',9,'','Cut every wire and the crew wins.'],['#track',9,'','A tick means all four of that number are cut.']];
  document.addEventListener('click',e=>{if(!on()||!e.target.closest)return;const stop=()=>{e.stopImmediatePropagation();e.preventDefault()};
    if(e.target.closest('#jobchip')){stop();if(!card)openCard();return}
    if(e.target.closest('.fgundo')){stop();undo();return}
    if(card||UI.sel&&UI.sel.mode==='choose')return;
    for(const [q,s,k,t] of LATER){const el=e.target.closest(q);if(!el)continue;if(st()>=s||k&&UI.first.told['t'+k]||el.classList.contains('fgring'))return;if(k)UI.first.told['t'+k]=1;stop();TBL.capSeat=-1;TBL.cap='';setSay(t+(s<9?' Stage '+s+' explains it.':''),plRead(t)+800);plWait();return}},true);
  // ---------- the cards ----------
  const wire=(v,c)=>`<i class="fw ${c||''}">${v}</i>`;
  const PIC=[ '',()=>wire('','q" data-t="6')+'<b>+</b>'+wire(6,'b')+'<b>=</b>'+wire(6,'b x')+wire(6,'b x'),()=>wire(3,'b x')+wire('?','q')+wire(4,'b x'),()=>'<i class="fg" style="background-image:var(--a-eq6)"></i>'+wire('Y','y')+wire('Y','y')+wire('R','r'),()=>'<i class="fg" style="background-image:var(--a-dd)"></i>'+wire('?','q')+wire('?','q')];
  const news=s=>s===1?['You and your crew win together: cut every wire on the table.','Your turn: tap a crew wire, then your wire with the same number.','Right: both wires are cut. Wrong: the fuse burns a step.','The fuse has '+pl(G.dial,'step')+'. At 0 the bomb goes off.']:
    s===2?['Every rack runs low to high. There are four of each number.','So a cut or shown wire tells you about its neighbours.','Between a 3 and a 4 sits only a 3 or a 4.']:
    s===3?['Gear opens when two wires of its number are cut. Each works once.','Yellow matches only yellow. 4.1 means: right after the 4s.','Red is never cut. Point at it and the bomb goes off.']:
    ['Now you choose alone. Stuck? The bulb at the top works out one wire.','Your crew uses the gear now too. Tap a card to read it.','Twin Probe: once a job, point at two wires with one number.','Whoever holds only red shows it. All wires gone: you win.'];
  const goalLong=s=>s===1?'cut your first pair.':s===2?'cut a wire that shows no token.':s===3?'cut the yellow pair, and stay off the red.':`cut the last ${left()} wires. The fuse has ${pl(G.dial,'step')}.`;
  const met=()=>{const n=UI.first.n,s=st();return s===1?!!n.hit:s===2?!!n.blind:s===3?!F.yLeft():false};
  function shut(){if(card){card.remove();card=null}}
  function show(cls,title,html,btns){shut();clearTimeout(UI.aiT);UI.aiT=null;card=document.createElement('div');card.id='fgcard';card.setAttribute('role','dialog');card.setAttribute('aria-modal','true');card.setAttribute('aria-label',title);
    card.innerHTML=`<div class="card2 ${cls}"><h2>${esc(title)}</h2>${html}<div class="row">${btns.map((b,i)=>`<button class="big${i?'':' go'}" data-fg="${i}">${esc(b[0])}</button>`).join('')}</div></div>`;
    const born=Date.now();card.addEventListener('click',e=>{const b=e.target.closest('[data-fg]');if(!b||Date.now()-born<500)return;sfx('click');const f=btns[+b.dataset.fg][1];shut();f()});document.body.appendChild(card);refresh();card.querySelector('.go').focus({preventScroll:true})}
  const list=a=>'<ul>'+a.filter(Boolean).map(t=>`<li>${esc(t)}</li>`).join('')+'</ul>';
  const title=s=>`Stage ${s} of ${F.STAGES}: ${NAME[s]}`;
  function go(s){UI.first=fresh(s);hist=[];refresh()}
  function openCard(){const s=st();show('fgo',title(s),`<p class="fgpic" aria-hidden="true">${PIC[s]()}</p>`+list(news(s))+`<p class="fggoal"><b>Goal:</b> ${esc(goalLong(s))}</p>`,[[UI.first.turns?'Go on':'Start',()=>refresh()]].concat(s<=F.LAST?[['I know this: skip',()=>{UI.first=fresh(s+1);hist=[];openCard()}]]:[]))}
  const total=()=>`Together you cut ${wires(x=>x.cut)} of ${wires()} wires. The fuse has ${pl(G.dial,'step')} left.`;
  function did(s){const n=UI.first.n,c=UI.first.sum;
    return s===1?[n.hit?'You cut '+pl(n.hit,'pair')+' by reading a token.':'No pair yet. Tokens never lie: use them.',c.help?`${nm(c.help)} used the wire you showed.`:'',c.crew?`Your crew cut ${pl(c.crew,'more wire')}.`:'']:
      s===2?[n.blind?`You worked out ${n.blind} with no token.`:'You can still work out wires from their neighbours.',n.solo?'You held all that was left of a number: no risk.':'',c.cm?`${nm(c.cm)} guessed wrong: one step gone, but that wire is now known.`:'']:
      [n.yellow?'You cut the yellow pair.':F.yLeft()?'The yellow pair is still in the bomb.':'The yellow pair is gone.',n.back?'Rewind gave the fuse one step back.':'',G.st.some(q=>q.w.some(x=>!x.cut&&isRed(x.id)))?'The red wire is still in there, between 5 and 6.':'']}
  function stageEnd(){const s=st();UI.first.end=1;store();sfx('phew');show('fgdone',`Stage ${s} done`,list(did(s))+`<p class="fgsum">${esc(total())}</p><p>Next: <b>${esc(title(s+1))}</b></p>`,[['Go on',()=>{UI.first=fresh(s+1);hist=[];store();openCard()}]].concat(s<F.LAST?[['I know this: skip stage '+(s+1),()=>{UI.first=fresh(s+2);hist=[];store();openCard()}]]:[]))}
  function boom(){const by=G.over.by;show('fgboom','BOOM!',`<p>${esc(overWhy(G.over.why,by,UI.V)+lastMissSay(G.over,UI.V))}.</p><p>In a real job that is the end. Here you take the last move back.</p>`,hist.length?[['Take it back',undo]]:[['Start again',start]])}
  function win(){const c=UI.first.sum,m=G.stats.miss||0,row=(a,b,t)=>`<tr><th>${a}</th><td><b>${b}</b>${esc(t)}</td></tr>`;lsSet(KEY,null);lsSet(KEY+'_done',1);
    show('fgwin','Defused! You all win',`<table>${row('Wires cut',`${wires(x=>x.cut)} of ${wires()}`,'All cut is the only way to win.')}${row('Yours',c.mine||0,'The crew cut the rest: you win together.')}${row('Misses',m,m?'Each burnt one step and showed a wire.':'Not one step burnt.')}${row('Fuse left',G.dial,'At 0 you would all have lost.')}${row('Red','not touched','Shown at the end by whoever held it.')}</table><p>The full game starts at job 4: 12 numbers, red, yellow, three new gear cards.</p>`,[['Play the full game',full],['To the title',()=>showStart()]])}
  // ---------- called from the files that own the table: ui.js, tbl.js, clues.js, scorecard.js, start.js ----------
  const crew=x=>F.crewMove(x,UI.first);
  function toTitle(){if(G&&!G.over)store();leave();tutLeave()}
  function before(m,seat){const b={state:seat===0?mark():null,cut:wires(x=>x.cut),dial:G.dial};
    if(m.a==='dual'){const ws=m.ks.map(k=>G.st[m.st].w[k]);Object.assign(b,{hit:ws.some(w=>cv(w.id)===m.v),tok:ws.some(w=>w.tok.length),name:Who(ownerOf(m.st))+' '+word(m.v)})}return b}
  function played(b,m,seat){if(!UI.first)return;const c=UI.first.sum,dc=wires(x=>x.cut)-b.cut;
    if(seat===0){hist.push(b.state);if(hist.length>20)hist.shift();c.mine=(c.mine||0)+dc;mine(m,b,b.dial)}
    else{c.crew=(c.crew||0)+dc;if(m.a==='dual'){if(b.hit&&b.tok&&ownerOf(m.st)===0)c.help=seat;if(!b.hit)c.cm=seat}}store()}
  const undoBtn=()=>hist.length&&!card&&!UI.sel?'<button class="chip sm fgundo">Undo</button>':'';   // in the place of the notes, which come with the full game
  function aim(V){now=null;if(card||G.over)return;try{now=due(V)}catch(e){console.error(e)}const u=now&&now.us[0],k=G.logN+':'+(now?now.t:'');   // once per line the crew row of the ringed wire opens
    if(u!=null&&k!==zk){zk=k;const s=seatOfU(u);if(s>0)TBL.zfix=s}}
  function bar(jc){const s=st(),g=s===4?`${left()} wires left`:GOAL[s],h=`<b>${esc(title(s))}</b><small>${met()?'&#10003;':'Goal:'} ${esc(g)}</small>`;if(jc._f!==h||!jc.querySelector('b')){jc._f=h;jc.innerHTML=h}jc.setAttribute('aria-label',title(s)+'. Goal: '+g)}
  function step(){if(card||!on())return;
    if(G.over){if(!UI.first.fin){UI.first.fin=1;setTimeout(()=>{if(on()&&G.over&&!card)G.over.win?win():boom()},ANIM?2600:0)}return}
    if(Date.now()>=TBL.sayT&&ended())stageEnd()}
  document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-a="first"],[data-a="firstnew"],[data-a="restart"]');if(!b||b.dataset.a==='restart'&&!on())return;e.stopImmediatePropagation();if(b.dataset.a==='first'&&saved())resume();else start()},true);
  return {start,resume,saved,done,leave,toTitle,store,crew,before,played,undoBtn,aim,ring,bar,step,ended,get card(){return card},get now(){return now}}})();
