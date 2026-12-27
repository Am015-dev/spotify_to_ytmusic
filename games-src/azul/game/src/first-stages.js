// ---------- the first game on the page: four visible stages with their cards, the one line, what is explained later, undo, resume (deal and rival: first-game.js) ----------
var FSTG=(function(){
  const F=FGAME,NAME=[0,'Racks and wall','Neighbours','Middle and floor','Finish the game'],DONE='sgz_first4';
  let shown=0,tiles=[],undo=null,due_=null,said='';   // shown = the stage on the screen (the engine is a round ahead while the round end plays)
  const on=()=>!!(G&&G.fg),mine=()=>G.pl[0],rv=()=>G.pl[1].nm,neg=n=>String(n).replace('-','−'),col=c=>TNAME[c].toLowerCase(),pl=(n,w)=>n+' '+w+(n===1?'':'s');
  const told=k=>!!G.fg.told[k],tell=k=>{G.fg.told[k]=1};
  const isDone=()=>{try{return localStorage.getItem(DONE)==='1'}catch(e){return false}};
  function start(){undo=null;tiles=[];shown=1;UI.pause=false;const o=F.setup('Tamsin');JY.start(o,{riv:['tamsin'],out:{rec:[],old:{}}})}   // out is set: the first game writes no records
  function full(){const x=UI.setup;x.np=2;x.seats=['human','ai','ai','ai'];
    try{if(!localStorage.getItem('sgz_extras2')){x.ex={gray:false,prism:false};saveExtras()}}catch(e){}   // no choice of my own yet: the base box I just learnt
    beginGame()}

  // ---- the goal of a stage
  const goal=s=>[0,'fill two racks this round.','set a tile that touches another tile.','lose no more than 2 points on the floor.',`have more points than ${rv()} when a wall row is full.`][s];
  function met(s){const p=(BF.disp||G).pl[0];if(s===1)return p.lines.filter((L,r)=>L.length===cap(r)).length>=2||tiles.length>=2;if(s===2)return tiles.some(t=>t.pts>1);if(s===4)return p.score>(BF.disp||G).pl[1].score;return false}
  function chip(){if(!on())return '';const s=shown||G.fg.stage;return `<button type="button" class="fg-chip" data-fg="card" aria-label="Stage ${s} of ${F.STAGES}: ${NAME[s]}. Show the goal"><b>Stage ${s} of ${F.STAGES}:</b> <span>${NAME[s]}</span></button>`}

  // ---- the one line. m = the pointed-at move (once per new rule), lit = the thing it talks about
  function due(hp){if(!on()||!hp||G.phase!=='offer'||G.over)return null;const s=G.fg.stage,p=hp,sel=UI.sel,ms=movesFor(sel),fit=ms.filter(m=>m.line<5);
    const cnt=(src,c)=>(src<0?G.ctr:G.fac[src]).filter(t=>t===c).length;
    if(sel){const sun=sel.src<0&&G.markerIn==='ctr';
      if(due_&&due_.m&&due_.m.src===sel.src&&due_.m.c===sel.c){const m=due_.m;
        if(m.k==='rack')return {m,t:'Tap rack 2: it holds two tiles.'};
        if(m.k==='near')return {m,t:`Tap rack ${m.line+1}: there it touches, for +${m.pts}.`};
        if(m.k==='sun')return {m,t:'The Sun costs 1, but you start next round.'}}
      if(sun)return {t:'You also get the Sun: −1, but you start next round.'};
      const n=cnt(sel.src,sel.c),over=fit.length?Math.min(...fit.map(m=>n-(cap(m.line)-p.lines[m.line].length))):0;
      if(over>0)return {t:`Too many: at least ${pl(over,'tile')} will fall to the floor.`,lit:'.bf-floor'};
      const end=fit.find(m=>p.wall[m.line].filter(v=>v>=0).length===4&&preview(m,0).full);if(end)return {t:`Rack ${end.line+1} finishes a wall row: then this round is the last.`,lit:`[data-bfrow="${end.line}"]`};
      const shut=[0,1,2,3,4].find(r=>p.lines[r].length<cap(r)&&rowHas(p,r,sel.c)&&(lineColour(p.lines[r])<0));if(shut!=null&&!told('shut'))return {k:'shut',t:`Rack ${shut+1} is shut: its wall row has ${col(sel.c)}.`,lit:`[data-bfrow="${shut}"] .bf-wall`};
      return null}
    if(!legalTakes(G,0).some(m=>m.line<5))return {t:'No rack takes these colours. What you tap falls to the floor.',lit:'.bf-floor'};
    const cross=told('cross')?-1:[0,1,2,3,4].find(c=>(G.ctr.includes(c)||G.fac.some(a=>a.includes(c)))&&![0,1,2,3,4].some(r=>lineOk(G,p,r,c)));
    if(s===1&&G.round===1&&!p.last&&G.fac[0].filter(t=>t===0).length===2)return {t:'Tap a blue tile: you take both blue tiles.',m:{act:'take',src:0,c:0,j:0,line:1,k:'rack'}};
    if(s===1){const r=[1,0,2,3,4].find(r=>p.lines[r].length===cap(r));
      if(r!=null&&!told('full'))return {k:'full',t:`Rack ${r+1} is full: at round end one tile moves to the wall.`,lit:`[data-bfrow="${r}"]`};
      if(!told('free'))return {k:'free',t:'Your choice now. Any colour, any rack that glows.'}}
    if(s===2&&!told('near')){let b=null;for(const m of legalTakes(G,0)){if(m.line>4||m.src<0&&G.markerIn==='ctr')continue;const v=preview(m,0);if(!v.full||v.pts<2||v.pen)continue;if(!b||v.pts>b.pts)b=Object.assign({},m,{pts:v.pts,k:'near'})}
      if(b)return {t:`Take ${col(b.c)}: it lands beside your tiles.`,m:b}}
    if(s===3&&!told('sun')&&G.markerIn==='ctr'&&G.ctr.length){let b=null,bv=-1e9;for(const m of legalTakes(G,0)){if(m.src>=0||m.line>4)continue;const x=phNow(m,0),v=x.net*2+x.pv.info.line+(x.pv.full?1:0);if(x.tp>=0&&v>bv){bv=v;b=Object.assign({},m,{k:'sun'})}}
      if(b)return {t:`Take ${col(b.c)} from the middle: you get the Sun too.`,m:b}}
    if(s===3&&!told('count'))return {k:'count',t:'Count first: extra tiles fall to the floor.',lit:'.bf-floor'};
    if(s===4&&!told('row')){const [r,n]=F.row(p),need=[0,1,2,3,4].filter(c=>!rowHas(p,r,c)).map(col);if(n<5)return {k:'row',t:`Your wall row ${r+1} still needs ${need.join(' and ')}.`,lit:`[data-bfrow="${r}"]`}}
    if(cross>=0)return {k:'cross',t:`Red ✗ on ${col(cross)}: none of your racks can take it now.`};
    return null}
  const line=hp=>{due_=due(hp);if(!UI.sel)said=due_&&due_.k||'';return due_?due_.t:''};   // said = the sentence before I picked a colour
  // one ring on the thing the line talks about; the ghost finger on the pointed-at move
  {const _g=bfGuide;bfGuide=function(hp){if(on()){const d=hp?due_:null;if(d&&d.m)BF.fingerOn=true;else if(BF.fgp)BF.fingerOn=false;BF.fgp=!!(d&&d.m)}
      const r=_g.apply(this,arguments);if(on()&&hp&&due_&&due_.lit){const e=bfQ(due_.lit);if(e)e.classList.add('fg-lit')}return r};
   const _a=bfAdvice;bfAdvice=function(hp){if(on()&&due_&&due_.m){const {act,src,c,j,line}=due_.m;return {act,src,c,j,line}}return _a.apply(this,arguments)}}

  // ---- my move: what was said is said; undo goes back to before it (also over the rival's answer) until the round ends
  {const _go=go;go=function(m){if(on()&&m&&m.act==='take'&&sideToAct()===0){if(said)tell(said);if(due_&&(due_.k||due_.m))tell(due_.k||due_.m.k);said='';BF.tip=null;undo={r:G.round,s:JSON.stringify(G)}}return _go.apply(this,arguments)}}
  const canUndo=()=>on()&&!!undo&&undo.r===G.round&&!G.over;
  function back(){if(!canUndo()||BF.busy)return;const g=JSON.parse(undo.s);G=g;undo=null;UI.sel=null;UI.tgt=null;UI.adv=null;BF.did=null;BF.didR=null;BF.tip=null;BF.advK='';sfx('click');refresh()}
  const undoBtn=()=>canUndo()&&!UI.sel?'<button type="button" class="fg-undo" data-fg="undo">Undo</button>':'';

  // ---- a touch on a thing says what it is; the stage that explains it is named while it is still ahead
  function touch(t){if(!on()||UI.sel||BF.busy||!me()||G.over)return false;const s=G.fg.stage,later=n=>s<n?` Stage ${n} explains it.`:'';let x='';
    if(t.closest('[data-k="sun"],.bf-sunlbl'))x='The Sun: −1, and you start next round.'+later(3);
    else if(t.closest('.bf-floor'))x='The floor: tiles that do not fit cost points.'+later(3);
    else if(t.closest('.bf-wall'))x='Your wall: a full rack sends one tile here.'+later(2);
    else if(t.closest('.bf-rack'))x='First tap a colour on a kiln, then a rack.';
    else if(t.closest('.bf-pool')&&!G.ctr.length)x='The middle: tiles nobody took wait here.'+later(3);
    if(!x)return false;rvTip(x);sfx('click');return true}

  // ---- the cards
  let box=null;
  function card(title,body,btns,cls){return new Promise(res=>{if(box)box.remove();const d=box=document.createElement('div');d.className='fg-ov';d.innerHTML=`<div class="bf-card fg-card ${cls||''}" role="dialog" aria-modal="true" aria-label="${title}" tabindex="-1"><h2>${title}</h2>${body}<div class="fg-acts">${btns.map(([k,t,g])=>`<button type="button" class="bf-go${g?' ghost':''}" data-fgb="${k}">${t}</button>`).join('')}</div></div>`;
      for(const ev of ['pointerdown','click'])d.addEventListener(ev,e=>{e.stopPropagation();if(ev!=='click')return;const b=e.target.closest('[data-fgb]');if(!b)return;sfx('click');d.remove();if(box===d)box=null;res(b.dataset.fgb)});
      BF.fl.innerHTML='';BF.root.appendChild(d);d.firstChild.focus({preventScroll:true})})}
  const li=a=>`<ul>${a.map(t=>`<li>${t}</li>`).join('')}</ul>`;
  function news(s){const B=bonusOf(null),[r,n]=F.row(mine());
    return s===1?['Most points wins. Points come from tiles on your wall.','Your turn: take all tiles of one colour from a kiln. Put them on one rack.','Round end: each full rack sends one tile to its colour on the wall. Other racks wait.']
      :s===2?['A tile alone scores 1.','A tile that touches others scores each line it joins.','2 across and 3 down: 2 + 3 = 5 points.']
      :s===3?['Tiles nobody took lie in the middle. You can take there too.','The first to do so gets the Sun: −1, but starts next round.',`Tiles that do not fit fall to the floor: ${[0,1,2,3,4,5,6].map(i=>neg(floorAt(i))).join(', ')}.`]
      :['A full wall row ends the game after that round.',`Your row ${r+1} has ${n} of 5 tiles.`,`Then extra points: full row +${B.row}, full column +${B.col}, all five of a colour +${B.colour}.`]}
  const PIC=[0,()=>HPIC.racks(),()=>HPIC.wall(),()=>HPIC.middle(),()=>HPIC.bonus()];
  async function open(again){const s=G.fg.stage,g0=G;shown=s;html();bfDraw();
    const k=await card(`Stage ${s} of ${F.STAGES}: ${NAME[s]}`,`<div class="fg-pic">${PIC[s]()}</div>${li(news(s))}<p class="fg-goal"><b>Your goal:</b> ${goal(s)}</p>${s===1&&!again?'<p class="fg-note">For a short game both walls start with one red tile.</p>':''}`,
      [['go',again?'Play on':'Start']].concat(s<F.STAGES?[['skip','I know this',1]]:[]));
    if(G!==g0)return;if(k==='skip'){G.fg.stage++;save();return open()}html();bfDraw()}
  function save(){try{localStorage.setItem(SAVE,JSON.stringify(G))}catch(e){}}
  // outside the animation queue (chip, resume) the rival waits while the card lies on the table
  async function openHeld(again){UI.pause=true;clearTimeout(aiTimer);aiTimer=null;const g0=G;await open(again);UI.pause=false;if(G===g0){render();schedule()}}
  const why=t=>t.h<2&&t.v<2?', it stands alone':' = '+[t.h>1?t.h+' across':'',t.v>1?t.v+' down':''].filter(Boolean).join(' + ');
  function closing(s){const S=BF.disp,p=S.pl[0],q=S.pl[1],R=G.rsum&&G.rsum[0]||{floor:0,nb:0},wait=p.lines.map((L,r)=>L.length?r+1:0).filter(Boolean),o=[];
    if(!tiles.length)o.push('No rack was full, so no tile went to your wall.');
    tiles.forEach(t=>o.push(`Rack ${t.r+1}, ${col(t.col)}: <b>+${t.pts}</b>${why(t)}.`));
    if(R.nb)o.push(`Floor, ${R.sun?'the Sun'+(R.nb>1?' and '+pl(R.nb-1,'tile'):''):pl(R.nb,'tile')}: <b>${neg(R.floor)}</b>.`);else o.push('Floor: empty, nothing lost.');
    if(wait.length)o.push(`Rack${wait.length>1?'s':''} ${wait.join(', ').replace(/, (\d)$/,' and $1')} not full: the tiles stay for next round.`);
    const ok=s===3?R.floor>=-2:met(s),lead=p.score===q.score?`Level at ${p.score} points.`:p.score>q.score?`You lead ${p.score} to ${q.score}.`:`${esc(q.nm)} leads ${q.score} to ${p.score}.`;
    return `<div class="fg-pic wall">${phWallSVG(p,{marks:tiles})}</div>${li(o)}<p class="fg-goal"><b>${ok?'Goal reached.':'Goal missed. You can still win.'}</b> ${lead}</p><p>Next: <b>Stage ${s+1} of ${F.STAGES}: ${NAME[s+1]}</b></p>`}
  const html=()=>{const D=document.documentElement;if(on())D.dataset.fg=shown||G.fg.stage;else delete D.dataset.fg};

  // ---- the round end: each of my tiles says why it scores; then the two cards around the new deal
  {const _w=bfWall;bfWall=async function(x){await _w.apply(this,arguments);if(!on()||x.p!==0)return;const w=BF.disp.pl[0].wall,[h,v]=runsAt(w,x.r,x.c),t={r:x.r,c:x.c,col:w[x.r][x.c],pts:x.pts,h,v};
     tiles.push(t);const run=bfRun1(w,x.r,x.c).map(([r,c])=>bfSlot(`w0_${r}_${c}`)).filter(Boolean);
     BF.say=`Rack ${x.r+1}: +${x.pts}${why(t)}`;BF.hint.innerHTML=bfHintHTML(BF.disp,null);run.forEach(e=>e.classList.add('lit'));await bfWaitR(shown<3?1700:900);run.forEach(e=>e.classList.remove('lit'))};
   const _b=bfBanner;bfBanner=function(){if(on()&&(BF.tile||shown<3))return;return _b.apply(this,arguments)};   // the line and the card say it; a late cheer would lie on the kilns
   const _s=bfStep;bfStep=async function(e){if(!on())return _s.apply(this,arguments);
     if(e.t==='wallphase'){tiles=[];await _s.apply(this,arguments);if(shown===1){BF.say='Round over. Each full rack sends one tile.';bfDraw();await bfWaitR(2200)}return}
     if(e.t!=='round')return _s.apply(this,arguments);
     await _s.apply(this,arguments);if(on()&&(e.round===1||shown<G.fg.stage)){undo=null;await open()}};
   const _f=bfFloors;bfFloors=async function(){await _f.apply(this,arguments);if(!on()||G.over||shown>=F.STAGES)return;const g0=G,s=shown;
     sfx('round');await card(`Stage ${s} done`,closing(s),[['go','Go on']],'done');if(G!==g0)return;BF.rs=''}}

  // ---- resume, and leaving for another game
  {const _l=loadSaved;loadSaved=function(){_l.apply(this,arguments);if(on()&&!G.over){shown=G.fg.stage;undo=null;tiles=[];html();openHeld()}else html()};
   const _r=bfRender;bfRender=function(){html();return _r.apply(this,arguments)};
   const _o=openStart;openStart=function(){if(on()){UI.pause=false}return _o.apply(this,arguments)};
   const _e=finish;finish=function(){const r=_e.apply(this,arguments);if(on()&&G.over){try{localStorage.setItem(DONE,'1')}catch(e){}}return r}}
  document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-fg]');if(!b||b===document.documentElement)return;e.preventDefault();e.stopPropagation();
    const a=b.dataset.fg;if(a==='start'){sfx('click');start()}else if(a==='full'){sfx('click');full()}else if(a==='undo')back();else if(a==='card'&&!BF.busy&&!box&&on()&&!G.over){sfx('click');openHeld(true)}},true);

  // ---- the title and the result
  const saved=sv=>sv&&sv.fg?`stage ${sv.fg.stage} of ${F.STAGES}`:'';
  const titleBtn=big=>`<button type="button" class="jy-b lg${big?' go bigb':''}" data-fg="start"><b>First game: learn in ${F.STAGES} stages</b><span>One real game, about 8 minutes</span></button>`;
  function rowWhy(k){if(!on())return '';const p=mine(),b=endBonus(p);const x={place:'each tile with its neighbours, all rounds',rows:b.rows?`you filled ${pl(b.rows,'row')}`:'no full row for you',cols:b.cols?`you filled ${pl(b.cols,'column')}`:'five tiles, top to bottom',colours:b.colours?`you have ${pl(b.colours,'whole colour')}`:'all five tiles of one colour',floor:'tiles that did not fit, and the Sun'}[k];return x?`<small class="fg-why">${x}</small>`:''}
  const endBtns=()=>'<div class="bf-btns"><button class="bf-go" data-fg="full">Play the full game</button><button class="bf-go ghost" data-bf="close">See boards</button></div>';
  return {on,start,isDone,saved,titleBtn,chip,line,undoBtn,touch,rowWhy,endBtns}})();
