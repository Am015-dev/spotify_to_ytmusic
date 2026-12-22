// ===================== part 2: replay one move, one beat at a time =====================
function say(text,cls,sub){UI.res={text,cls:cls||'',sub:sub||''};renderRes();const l=$('#live');if(l)l.textContent=text}
async function kitWait(p,max){if(!p||!p.then)return;await Promise.race([p,sleep(max||2500)])}
function stepsLen(steps){return steps.length}
// ---------- pacing: nothing happens unseen. Each step has a caption, a highlight and at least STEP ms; one step at a time. A tap finishes the current step. ----------
const STEP=1200;
const calmMotion=()=>{try{return matchMedia('(prefers-reduced-motion:reduce)').matches}catch(e){return false}};
const setPace=v=>{try{TWKit.setSpeed(v)}catch(e){}};
// a log line in table words ("You lay a tile"); the Log window keeps the full sentence
function capText(t){t=String(t);const me=youSeat(),mine=me>=0&&!hotSeat()?nm(me):null;let you=false;
  if(mine&&t.indexOf(mine)===0){you=true;t=t.slice(mine.length);t=t.indexOf("'s ")===0?'Your '+t.slice(3):'You'+t.replace(/^ is /,' are ').replace(/^ has /,' have ').replace(/^ (already )?(\w+?)s\b/,(m,a,v)=>/^(i|ha)$/.test(v)?m:' '+(a||'')+v)}
  else if(mine)t=t.split(mine).join('you');
  return t.replace(/ lays? a current at column \d+, row \d+\./,you?' lay a tile.':' lays a tile.').replace(/^A current at column \d+, row \d+ is torn from the sea\./,'A tile is torn from the sea.').replace(/ moves (north|east|south|west)/,' swims $1').replace('stays put: a new leviathan rises instead','a new leviathan will rise')}
// eased 0..1 over ms; a tap (sleepFlush) jumps to the end
function slide(ms,f){if(calmMotion()){f(1);return sleep(ms)}let on=true;const t0=performance.now(),d=Math.max(1,ms/(UI.speed||1));
  const st=()=>{if(!on)return;const k=Math.min(1,(performance.now()-t0)/d);f(k<.5?2*k*k:1-2*(1-k)*(1-k));if(k<1)requestAnimationFrame(st)};st();return sleep(ms).then(()=>{on=false;f(1)})}
// a leviathan (or the Maelstrom) swims from its square to the next one instead of vanishing and reappearing
function slideMon(k,from,to,ms){const S=TWKit._S,K=TWKit._K,L=S&&(k==='M'?S.mael:S.levs)[from[0]+','+from[1]];if(!L)return sleep(ms);const dx=to[0]-from[0],dz=to[1]-from[1];
  if(Math.abs(dx)+Math.abs(dz)>1)return sleep(ms);   // thrown by a Rift Gate: not a swim
  const o=[L.mesh,L.group,L.g].filter(Boolean).map(q=>[q.position,q.position.x,q.position.z]),node=L.node||null;
  return slide(ms,e=>{for(const q of o){q[0].x=q[1]+dx*e;q[0].z=q[2]+dz*e}if(node)node.setAttribute('transform',`translate(${dx*e} ${dz*e})`);if(K)K.dirty=true})}
function tray(dice,roll){UI.tray={dice,roll:!!roll};renderRes()}
async function playEvents(evs,gen){
  UI.skip=!!UI.skipAll;UI.mphLive=true;const base=UI.speed||1;let was=false;
  try{for(let i=0;i<evs.length;i++){const e=evs[i];if(UI.gen!==gen||!UI.started)break;
    if(e.t==='turn'&&!UI.skipAll)UI.skip=false;
    if(e.t!=='arrive')UI.arrow=null;UI.focus=null;UI.next=evs[i+1]||null;if(e.t==='turn'){const j=evs.findIndex((x,k)=>k>i&&(x.t==='turn'||x.t==='dice'));UI.willRoll=j>0&&evs[j].t==='dice'}
    let inst=UI.skip;if(inst&&e.t==='sink'&&G.seats[e.seat]&&G.seats[e.seat].human)inst=false;UI.hush=inst;   // your own junk sinking always plays
    // Skip: the rest is applied to the board at once; first let a half-played animation finish
    if(inst&&e.t!=='turn'){if(!was){was=true;setPace(1000);await new Promise(r=>setTimeout(r,50))}try{evNow(e)}catch(x){console.error(x)}continue}
    was=false;setPace(base);try{await playEv(e,gen)}catch(x){console.error(x)}ovUpdate()}}finally{UI.hush=false;setPace(base)}
  UI.mphLive=false;UI.hiMon=null;UI.arrow=null;UI.focus=null;UI.tray=null;
  if(UI.gen===gen){UI.res=null}
}
// one beat applied instantly: the same board bookkeeping as playEv, no animation, no sound, no wait
function evNow(e){const key=e.x+','+e.y;
  switch(e.t){
  case 'log':break;
  case 'dice':{const nx=UI.mphNext;if(nx&&nx.d[0]===e.d[0]&&nx.d[1]===e.d[1]){UI.mph=nx;UI.mphNext=null}if(UI.mph){UI.mph.roll=false}break}
  case 'start':{const id=sid(e.seat);if(!KS.ships[id]){TWKit.addShip(id,{color:colOf(e.seat).id,c:e.x,r:e.y,port:e.e,splash:false});KS.ships[id]={c:e.x,r:e.y,port:e.e}}break}
  case 'monact':{UI.trig.move=1;if(e.turned){const m=monById(e.id);if(m&&KS.mons[m.x+','+m.y]){TWKit.placeLeviathan(m.x,m.y,{arrows:levArrows(m.id),rot:m.r,animate:false});KS.mons[m.x+','+m.y]=m.id+':'+m.r}}break}
  case 'place':KS.tiles[key]=e.card[0]+':'+e.card[1];TWKit.ghost(null);TWKit.placeTile(e.x,e.y,{paths:pathsOf(e.card[0],e.card[1]),animate:false});break;
  case 'sail':{const id=sid(e.seat);if(!KS.ships[id]||!e.steps.length)break;const last=e.steps[e.steps.length-1],p={c:last.c,r:last.r,port:last.to};TWKit.setShipAt(id,p);KS.ships[id]=p;if(e.st==='edge'||e.st==='mon')KS.hold[e.seat]=1;break}
  case 'warp':{const id=sid(e.seat);if(!KS.ships[id])break;const p={c:e.to[0],r:e.to[1],port:0};TWKit.setShipAt(id,p);KS.ships[id]=p;break}
  case 'gate':TWKit.riftGate(e.x,e.y,true,{color:'violet'});KS.gates[key]=1;break;
  case 'arrive':{UI.trig.lev=1;if(e.spawn)UI.trig.move=1;
    if(e.k==='M'){if(e.from){TWKit.maelstrom(e.from[0],e.from[1],false);delete KS.mael[e.from[0]+','+e.from[1]]}if(KS.tiles[key]){TWKit.removeTile(e.x,e.y);delete KS.tiles[key]}TWKit.maelstrom(e.x,e.y,true);KS.mael[key]=1;break}
    if(e.from){TWKit.removeLeviathan(e.from[0],e.from[1],{silent:true});delete KS.mons[e.from[0]+','+e.from[1]]}
    if(KS.tiles[key]){TWKit.removeTile(e.x,e.y);delete KS.tiles[key]}
    TWKit.placeLeviathan(e.x,e.y,{arrows:levArrows(e.id),rot:e.r,kind:e.id%2?'dragon':'serpent',animate:false});KS.mons[key]=e.id+':'+e.r;break}
  case 'destroy':if(KS.tiles[key]){TWKit.removeTile(e.x,e.y);delete KS.tiles[key]}break;
  case 'rmon':if(e.k==='M'){TWKit.maelstrom(e.x,e.y,false);delete KS.mael[key]}else{TWKit.removeLeviathan(e.x,e.y,{silent:true});delete KS.mons[key]}break;
  case 'sink':{sunkAdd(e);UI.trig.sunk=1;const id=sid(e.seat);if(KS.ships[id]){TWKit.removeShip(id);delete KS.ships[id]}delete KS.hold[e.seat];break}
  case 'wavenew':kitWave({x:e.x,y:e.y,r:e.r});break;
  case 'wave':kitWave(e.to);break;
  default:break}}
async function playEv(e,gen){
  switch(e.t){
  case 'log':{if(e.skip||/^Turn \d+/.test(e.text)||/ rolls \d\+\d=/.test(e.text))break;   // the turn and the two dice have their own beats
    const nx=UI.next,lay=nx&&(nx.t==='place'||nx.t==='gate');if(nx&&nx.x!=null)UI.focus=[nx.x,nx.y];say(capText(e.text),e.c==='bad'?'bad':e.c==='big'?'big':'');ovUpdate();await sleep(lay?700:STEP);break}
  case 'turn':{UI.curTurn=e.seat;UI.curTurnN=e.n;UI.tray=null;renderRoad();renderBar();const mine=e.seat===youSeat()&&!hotSeat();ovUpdate();
    // your dice are yours: they wait for your tap (Settings can roll them for you)
    if(mine&&UI.willRoll&&!UI.autoRoll&&!UI.skipAll&&!(UI.speed>9)&&!lessonOn()&&!NET.on){await new Promise(r=>{UI.rollWait=r;phStrip()});UI.rollWait=null;break}
    say(mine?'Your turn.':nm(e.seat)+"'s turn.",'');await sleep(STEP*(mine?.5:1));break}
  case 'start':{const id=sid(e.seat);UI.focus=[e.x,e.y];say(e.seat===youSeat()&&!hotSeat()?'You start here.':nm(e.seat)+' starts here.','');ovUpdate();sfx('splash');
    if(!KS.ships[id]){KS.ships[id]={c:e.x,r:e.y,port:e.e};const p=TWKit.addShip(id,{color:colOf(e.seat).id,c:e.x,r:e.y,port:e.e,splash:!calmMotion()});ovUpdate();await kitWait(p,1200)}await sleep(700);break}
  case 'dice':{const nx=UI.mphNext;if(nx&&nx.d[0]===e.d[0]&&nx.d[1]===e.d[1]){UI.mph=nx;UI.mphNext=null}if(!UI.mph||UI.mph.d!==e.d&&(UI.mph.d[0]!==e.d[0]||UI.mph.d[1]!==e.d[1]))UI.mph={d:e.d.slice(),total:e.d[0]+e.d[1],wake:e.d[0]+e.d[1]>=6&&e.d[0]+e.d[1]<=8,lines:[],seat:e.seat,shown:0};
    const w=e.seat===youSeat()&&!hotSeat()?'You':nm(e.seat),d=[[e.d[0],'g'],[e.d[1],'b']];UI.mph.roll=true;UI.mph.shown=0;UI.trig.roll=1;sfx('dice_roll');UI.res={text:w+(w==='You'?' roll':' rolls')+' two dice.',cls:''};
    if(!calmMotion()){tray(d,1);await sleep(750)}
    UI.mph.roll=false;UI.tray={dice:d};sfx(UI.mph.wake?'leviathan_roar':'click');say(`${w} rolled ${e.d[0]} + ${e.d[1]} = ${UI.mph.total}. ${UI.mph.wake?'The leviathans wake!':'The sea stays calm.'}`,UI.mph.wake?'bad':'');await sleep(1500);break}
  case 'monact':{UI.hiMon=e.id;const kk=Object.keys(KS.mons).find(k=>+KS.mons[k].split(':')[0]===e.id);if(kk)UI.focus=kk.split(',').map(Number);
    if(UI.mph&&e.ln!=null)UI.mph.shown=e.ln+1;const ln=UI.mph&&e.ln!=null&&UI.mph.lines[e.ln];UI.tray={dice:[[e.die,'r']]};say(capText(levName(e.id)+' '+(e.cap||ln&&ln.txt||'moves'))+'.','');ovUpdate();
    const goes=UI.next&&UI.next.t==='arrive'&&UI.next.id===e.id;if(goes&&UI.next.from){UI.arrow={a:sqW(UI.next.from[0],UI.next.from[1]),b:sqW(UI.next.x,UI.next.y)};ovUpdate()}await sleep(goes?800:STEP);
    if(e.turned){const m=monById(e.id);if(m&&KS.mons[m.x+','+m.y]){TWKit.placeLeviathan(m.x,m.y,{arrows:levArrows(m.id),rot:m.r,animate:false});KS.mons[m.x+','+m.y]=m.id+':'+m.r;sfx('splash');await sleep(700)}}UI.trig.move=1;break}
  case 'place':{const k=e.x+','+e.y;sfx('tile_place');KS.tiles[k]=e.card[0]+':'+e.card[1];TWKit.ghost(null);UI.focus=[e.x,e.y];ovUpdate();await kitWait(TWKit.placeTile(e.x,e.y,{paths:pathsOf(e.card[0],e.card[1])}),1800);await sleep(500);break}
  case 'sail':{const id=sid(e.seat),k=KS.ships[id];if(!k||!e.steps.length)break;
    sfx('ship_creak');sfx('ship_glide',{at:.1});if(e.steps.length>2)sfx('wake_swish',{at:.2});
    const last=e.steps[e.steps.length-1];const n=e.steps.length,me=e.seat===youSeat()&&!hotSeat(),w=me?'You':nm(e.seat),v=me?' sail':' sails';
    say(e.seat!==UI.curTurn?`${w}${me?' are':' is'} carried along too.`:e.st==='edge'?`${w}${v} off the edge!`:e.st==='mon'?`${w}${v} into a leviathan!`:`${w}${v} ${n} tile${n>1?'s':''}.`,e.st==='edge'||e.st==='mon'?'bad':'');
    const dur=Math.max(1.1,.75*n);await kitWait(TWKit.moveShip(id,e.steps,{dur}),dur*1000+1500);KS.ships[id]={c:last.c,r:last.r,port:last.to};
    if(e.st==='edge'||e.st==='mon')KS.hold[e.seat]=1;await sleep(300);break}
  case 'warp':{const id=sid(e.seat);if(!KS.ships[id])break;const a=e.from||[e.to[0],e.to[1]];sfx('rift_gate');await kitWait(TWKit.riftWarp(id,{c:a[0],r:a[1]},{c:e.to[0],r:e.to[1]},{port:0}),3000);KS.ships[id]={c:e.to[0],r:e.to[1],port:0};say(capText(`${nm(e.seat)} is carried through the Rift Gate!`),'big');await sleep(STEP);break}
  case 'gate':{say('A Rift Gate opens. Whatever touches it is thrown far away.','big');sfx('rift_gate');KS.gates[e.x+','+e.y]=1;await kitWait(TWKit.riftGate(e.x,e.y,true,{color:'violet'}),1500);await sleep(500);break}
  case 'arrive':{const key=e.x+','+e.y;if(UI.mph&&e.ln!=null){UI.mph.shown=e.ln+1;renderRes()}
    UI.hiMon=e.id;UI.focus=[e.x,e.y];if(e.from)UI.arrow={a:sqW(e.from[0],e.from[1]),b:sqW(e.x,e.y)};
    if(e.k==='M'){say(e.from?'The Maelstrom moves. It swallows what it enters.':'The Maelstrom rises! It swallows what it enters.','big');ovUpdate();sfx('maelstrom');
      if(e.from){await sleep(500);await slideMon('M',e.from,[e.x,e.y],700);TWKit.maelstrom(e.from[0],e.from[1],false);delete KS.mael[e.from[0]+','+e.from[1]]}
      if(KS.tiles[key]){TWKit.destroyTile(e.x,e.y);delete KS.tiles[key]}TWKit.maelstrom(e.x,e.y,true);KS.mael[key]=1;await sleep(e.from?500:STEP);break}
    const L={arrows:levArrows(e.id),rot:e.r,kind:e.id%2?'dragon':'serpent'};UI.trig.lev=1;
    if(e.from){ovUpdate();sfx('splash');await slideMon('L',e.from,[e.x,e.y],700);TWKit.removeLeviathan(e.from[0],e.from[1],{silent:true});delete KS.mons[e.from[0]+','+e.from[1]];
      const hit=!!KS.tiles[key];if(hit){sfx('tile_destroyed');TWKit.removeTile(e.x,e.y);delete KS.tiles[key]}
      TWKit.placeLeviathan(e.x,e.y,Object.assign({animate:false},L));KS.mons[key]=e.id+':'+e.r;ovUpdate();
      if(hit){try{TWKit.fx('splash',e.x-BC,e.y-BC,1.2)}catch(x){}say(levName(e.id)+' smashes the tile.','bad');await sleep(STEP)}else await sleep(200);break}
    // a new leviathan rises: its square glows, then it comes up
    UI.trig.move=1;UI.tray=null;say(levName(e.id)+' rises from the deep!','bad');ovUpdate();await sleep(500);
    if(KS.tiles[key]){sfx('tile_destroyed');TWKit.destroyTile(e.x,e.y);delete KS.tiles[key];await sleep(450)}
    sfx('leviathan_spawn');sfx('leviathan_roar',{at:.4});KS.mons[key]=e.id+':'+e.r;await kitWait(TWKit.placeLeviathan(e.x,e.y,L),2200);await sleep(600);break}
  case 'destroy':{const key=e.x+','+e.y;if(KS.tiles[key]){sfx('tile_destroyed');TWKit.destroyTile(e.x,e.y);delete KS.tiles[key];await sleep(500)}break}
  case 'rmon':{const key=e.x+','+e.y;
    if(e.why==='cannon'){const sh=KS.ships[sid(e.by!=null?e.by:G.cur)];sfx('cannon');await kitWait(TWKit.cannonShot({from:sh?sid(e.by!=null?e.by:G.cur):{c:e.x,r:e.y},to:{c:e.x,r:e.y},hit:true}),2500)}else sfx('splash');
    if(e.k==='M'){TWKit.maelstrom(e.x,e.y,false);delete KS.mael[key]}else{TWKit.removeLeviathan(e.x,e.y);delete KS.mons[key]}await sleep(700);break}
  case 'sink':{sunkAdd(e);const id=sid(e.seat),k=KS.ships[id];if(!k){await sleep(400);break}const w=e.why;
    if(/collided/.test(w)){const partner=Object.keys(KS.ships).find(o=>o!==id&&!KS.ships[o].dying&&KS.ships[o].c===k.c&&KS.ships[o].r===k.r&&KS.ships[o].port===k.port);
      sfx('crash');if(partner)await kitWait(TWKit.collide(id,partner),1500);if(window.TWFX)TWFX.sink(k);sfx('ship_sink',{at:.3});TWKit.sinkShip(id,{how:'crash'});delete KS.ships[id];if(partner){TWKit.sinkShip(partner,{how:'crash'});delete KS.ships[partner]}await sleep(900);try{TWKit.removeShip(id);if(partner)TWKit.removeShip(partner)}catch(x){}break}
    let how='wave',at;if(/Maelstrom/.test(w)){how='maelstrom';const m=G.mons.find(q=>q.k==='M')||(G.arr&&G.arr.k==='M'&&G.arr);if(m)at={c:m.x,r:m.y};sfx('maelstrom')}
    else if(/ran into|crushed|blocked/.test(w)){how='leviathan';const mm=e.pos&&e.pos.on?e.pos.on:(e.pos&&e.pos.x!=null?[e.pos.x,e.pos.y]:null);if(mm)TWKit.leviathanRoar(mm[0],mm[1]);sfx('leviathan_roar')}
    else if(/capsized/.test(w)){how='wave';sfx('rogue_wave')}else sfx('splash');
    if(window.TWFX)TWFX.sink(k);sfx('ship_sink',{at:.2});delete KS.hold[e.seat];delete KS.ships[id];UI.trig.sunk=1;await kitWait(TWKit.sinkShip(id,{how,at}),2500);try{TWKit.removeShip(id)}catch(x){}await sleep(250);break}
  case 'wavenew':{kitWave({x:e.x,y:e.y,r:e.r});if(window.TWFX)TWFX.wave(e);sfx('rogue_wave');say(`A Rogue Wave arrives: ${(e.r&1)?'column '+(e.x+1):'row '+(e.y+1)}, strength 2. A junk in that band must roll 2 or more or capsize; the wave moves on and gets stronger.`,'big');await sleep(2000);break}
  case 'wave':{sfx('rogue_wave');TWKit.shake&&TWKit.shake(.04,500);kitWave(e.to);if(window.TWFX)TWFX.wave(e.to);await sleep(1000);break}
  }
}

// a tap on the board or the caption finishes the current step at once; the next one still plays
document.addEventListener('pointerdown',e=>{if(!UI.busy||!G)return;const t=e.target;if(t&&t.closest&&t.closest('#board,.ps-line,.ps-stat,.tray,#res')){setPace(30);sleepFlush()}},true);
