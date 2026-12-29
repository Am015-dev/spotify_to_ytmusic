// The first game in three stages (REVIEWS/first-games-27dec): labels, cards and four one-time lines over the same first battle.
// G.first marks the battle (ui.js startGame), G.na = its stage state (saved with G). Saved copy: localStorage 'na_first' = {stage, G}.
const NA1={names:['','Move','Shoot','Finish the fight'],goal:['',
  'New: moving. Tap your ship, pick a move, then Fly. The rivals pick theirs in secret. Goal of the battle: destroy both rival ships.',
  'New: shooting. Goal: end a move with a rival ahead of you, and fire.',
  'Now it is all yours. Destroy every rival ship before they destroy yours.'],last:''};
function naSaved(){try{const o=JSON.parse(localStorage.getItem('na_first'));return o&&o.stage>=1&&o.stage<=3?o:null}catch(e){return null}}
function naPut(o){try{if(o)localStorage.setItem('na_first',JSON.stringify(o));else localStorage.removeItem('na_first')}catch(e){}}
function naStart(){const s=naSaved();   // the title button: continue at the stage that was left
  if(s&&s.G){try{localStorage.setItem(SAVE,s.G)}catch(e){}UI.mode='solo';startGame('load');resetGuide();camView('tilt');render();if(G&&G.first)return}
  startGame('solo',null,true);G.na={stage:s?s.stage:1,open:{},told:{}}}
function naCounts(){const t=k=>G.ships.filter(s=>s.side===k),left=k=>t(k).filter(s=>s.alive).reduce((n,s)=>n+Math.max(0,s.hull-hullDmg(s))+s.sh,0);
  return {mine:left(0),theirs:left(1),ships:t(1).filter(s=>s.alive).length}}
function naClose(){for(const id of ['nacard','narule']){const e=document.getElementById(id);if(e)e.remove()}NA1.last=''}
function naCard(title,lines,btns){naClose();const o=document.createElement('div');o.id='nacard';o.setAttribute('role','dialog');o.setAttribute('aria-modal','true');o.setAttribute('aria-label',title);o.setAttribute('data-help','');
  const box=document.createElement('div'),h=document.createElement('h2');h.textContent=title;box.append(h);
  for(const l of lines){const p=document.createElement('p');p.textContent=l;box.append(p)}
  for(const [label,fn] of btns){const b=document.createElement('button');b.type='button';b.textContent=label;b.addEventListener('click',e=>{e.stopPropagation();o.remove();fn()});box.append(b)}
  o.append(box);o.addEventListener('click',e=>e.stopPropagation());document.body.appendChild(o)}
const naTitle=n=>'Stage '+n+' of 3: '+NA1.names[n];
function naOpen(){const n=G.na.stage;naCard(naTitle(n),[NA1.goal[n]],[['Start',()=>{G.na.open[n]=1;G.na.from=G.round}],['Skip this stage',()=>{G.na.open[n]=1;if(n<3){G.na.stage=n+1}else naFull()}]])}
// what the last round did to my ship, in plain words (from the battle's own log)
function naHurt(){const me=G.ships.filter(s=>s.side===0),L=[].concat(...Array.from({length:Math.max(1,G.round-(G.na.from||1))},(_,i)=>(UI.ev||{})[G.round-1-i]||[])).filter(e=>me.some(s=>e.t.startsWith(s.name))).map(e=>e.t),has=re=>L.some(t=>re.test(t)),was=G.na.had||me.reduce((n,s)=>n+s.hull+s.shMax,0),lost=was-naCounts().mine,out=[];
  if(has(/(flies through|lands on) (an asteroid|the wreck)/))out.push('You flew into a rock: no action'+(L.some(t=>/(flies through|lands on) .*rolls (hit|crit)/.test(t))?', and it cost hull':'')+'. Moves marked ! hit one.');
  if(has(/ bumps into /))out.push('You bumped a ship: no action.');
  if(lost>0)out.push('You lost '+lost+' health.');
  return out}
// my last shot, told by its result
function naShot(){const R=(UI.results||[]).find(R=>{const a=ship(R.a);return a&&a.side===0});if(!R)return 'You fired your guns in round '+G.myShot+'.';
  const d=shortName(ship(R.d));return R.dead?'You destroyed '+d+'!':R.dmg?'You hit '+d+': '+R.dmg+' health gone.':'You shot at '+d+' and missed: '+(R.rolled?'it dodged.':'no hit rolled.')}
function naDone(){const n=G.na.stage,c=naCounts();
  const what=n===1?'You planned round 1 in secret, then both sides moved.':G.myShot>=G.na.from?naShot():'No clear shot yet: it takes a few turns to line one up.';
  naCard('Stage '+n+' done',[what,...(n===1&&G.na.auto?['Your ship took Focus by itself: better dice. From now on you pick its action.']:[]),...naHurt(),'Health left (hull and shield): you '+c.mine+', rivals '+c.theirs+'.',naTitle(n+1)+'. '+NA1.goal[n+1]],[['Next stage',()=>{G.na.stage=n+1;G.na.open[n+1]=1;G.na.from=G.round;G.na.had=naCounts().mine}]])}
// the first game after the lesson: two ships a side (one who follows the aim mark wins 59 %, bench-first-battle.js GAME=pair), the ones just met and one friend; the full squadrons wait behind Play
const NA_PAIR=[[{p:'ember',u:[]},{p:'cadet',u:[]}],[{p:'drill',u:[]},{p:'sentbr',u:[]}]];
function naFull(){naPut(null);naClose();if(G)G.first=0;const old={size:UI.size,squads:UI.squads,fac:UI.fac};Object.assign(UI,{size:'custom',squads:NA_PAIR,fac:[0,1]});try{startGame('solo');G.small=1;G.na={told:{}}}finally{Object.assign(UI,old)}}
// how each ship was lost, from the battle's own log
function naLost(){const out=[];for(const s of G.ships)if(!s.alive)for(const r in UI.ev||{}){const L=UI.ev[r],n=shortName(s),t=L.find(e=>e.t.startsWith(s.name)&&/flies off the battlefield|is destroyed/.test(e.t));if(!t)continue;
  const i=L.indexOf(t),fire=L.slice(0,i).some(e=>e.t.startsWith(s.name+"'s cockpit fire")&&/ hit\./.test(e.t)),k=(UI.kills||[]).find(k=>k.v===s.id);out.push(n+(/flies off/.test(t.t)?' flew off the mat':fire?' burned out after a critical hit':k&&ship(k.by)?' was shot by '+shortName(ship(k.by)):' was destroyed')+' in round '+r+'.');break}return out}
function naEnd(){const c=naCounts(),won=c.ships===0&&c.mine>0;G.na.ended=1;naPut(null);
  naCard(won?'You won!':'Battle over',['Rounds flown: '+G.round+'.','Rival ships destroyed: '+(2-c.ships)+' of 2.','Your hull and shield left: '+c.mine+'.',...naLost()],[['Next: a small battle',naFull],['Look at the battle',()=>{}]])}
// ---- one line the first time a thing matters, the thing lit ----
const NA_RULES=[
  {id:'cards',when:()=>G.na.stage===1&&G.phase==='plan',say:'Hull and shield: your health. Gun and dodge: your dice.',at:'#bfside section.y .scard'},
  {id:'dial',when:()=>G.phase==='plan'&&!!document.querySelector('#bfdial'),say:'White: normal. Green: easy. Red: hard, and no action after it.',at:'#bfdial'},
  {id:'stress',when:()=>G.ships.some(s=>s.side===0&&s.stress),say:'Stressed by a red move: no action until a green one.',at:'#bfside section.y .scard'},
  {id:'arc',when:()=>G.na.stage===2&&G.phase==='plan',say:'Guns only hit rivals ahead of you. The gold aim mark: best chance of a shot. The rivals fly too.',at:'.bfring[data-bfship="s1"]'},
  {id:'ends',when:()=>G.na.stage>=2&&G.phase==='plan'&&document.querySelectorAll('.bfend').length>1,say:'Diamonds: where that rival can end. Gold: you can shoot it there. Red: you cannot.',at:'#bfdial .dwin'},
  {id:'crit',when:()=>[...document.querySelectorAll('#bfdice .dw em')].some(e=>e.textContent==='crit')&&G.na.told.dice,say:'A crit is a hit. Without a shield left, it also breaks something on the ship.',at:'#bfdice'},
  {id:'dice',when:()=>!!document.querySelector('.bfd-r .die'),say:'Red dice attack, green dice dodge. A dodge cancels a hit.',at:'#bfdice'}];
// the small battle after it: the new words, each told once when it first shows
const NA_WORDS=[
  {id:'team',when:()=>G.phase==='plan',say:'Two ships each. Every ship gets its own move, then Fly.',at:'#bfside section.y .scard'},
  {id:'lock',when:()=>!!document.querySelector('[data-bfa="TL"]'),say:'Lock: when you shoot that rival, you may throw your misses again.',at:'[data-bfa="TL"]'},
  {id:'roll',when:()=>!!document.querySelector('[data-bfa="BR"],[data-bfa="BO"]'),say:'Boost and Roll: a small second hop, in place of better dice.',at:'[data-bfa="BR"],[data-bfa="BO"]'},
  {id:'cover',when:()=>[...document.querySelectorAll('.bftgt u')].some(e=>/rock/.test(e.textContent)),say:'A rock between you: the rival gets one more dodge die.',at:'.bftgt'},
  {id:'again',when:()=>!!document.querySelector('#bfdice .die.pick'),say:'Picked already: the dice that miss. An eye misses without Focus. Tap Reroll.',at:'#bfdice'}],NA_FOE=[   // the marks on a rival's card, in both games
  {id:'fstress',when:()=>G.phase==='plan'&&G.ships.some(s=>s.alive&&s.side===1&&s.stress),say:'Stress on a rival: no action for it until it flies a green move.',at:'#bfside section.e .scard'},
  {id:'fevade',when:()=>G.phase==='target'&&G.ships.some(s=>s.alive&&s.side===1&&s.evade),say:'Evade on a rival: it takes away one of your hits.',at:'#bfside section.e .scard'}],
  naRules=()=>(G.small?NA_WORDS:NA_RULES).concat(NA_FOE);
function naRect(sel){const r=[...document.querySelectorAll(sel)].map(e=>e.getBoundingClientRect()).filter(r=>r.width>4&&r.height>4);if(!r.length)return null;
  const l=Math.max(2,Math.min(...r.map(x=>x.left))-4),t=Math.max(2,Math.min(...r.map(x=>x.top))-4);return {left:l,top:t,width:Math.min(innerWidth-2,Math.max(...r.map(x=>x.right))+4)-l,height:Math.min(innerHeight-2,Math.max(...r.map(x=>x.bottom))+4)-t}}
function naRule(){let o=document.getElementById('narule');
  if(!o){const r=naRules().find(r=>!G.na.told[r.id]&&(!BF.wave||/^(dice|crit|stress)$/.test(r.id))&&r.when()&&naRect(r.at));if(!r)return;
    o=document.createElement('div');o.id='narule';o.dataset.rule=r.id;o.setAttribute('data-help','');o.innerHTML='<i></i><div><p></p><button type="button">OK</button></div>';o.querySelector('p').textContent=r.say;
    o.querySelector('button').addEventListener('click',e=>{e.stopPropagation();G.na.told[r.id]=1;o.remove()});document.body.appendChild(o)}
  const r=naRules().find(x=>x.id===o.dataset.rule),b=r&&naRect(r.at);if(!r){o.remove();return}if(!b){if(r.id==='dice'||r.id==='crit')G.na.told[r.id]=1;o.remove();return}   // follows the thing while the camera moves
  const ring=o.firstChild,bub=o.lastChild;Object.assign(ring.style,{left:b.left+'px',top:b.top+'px',width:b.width+'px',height:b.height+'px'});
  const h=bub.offsetHeight,under=b.top+b.height+8,bar=document.getElementById('bfbtns'),t=bar?bar.getBoundingClientRect():{top:1e4,bottom:1e4},hit=y=>y<t.bottom&&y+h>t.top;bub.style.top=(under+h<innerHeight-4&&!(hit(under)&&b.top-h-8>4&&!hit(b.top-h-8))?under:Math.max(4,b.top-h-8))+'px'}
function naTick(){const chip=document.getElementById('phchip');if(typeof G!=='undefined'&&G&&G.small&&!G.first&&!UI.info&&!G.winner){const b=document.getElementById('bfban');if(G.round>0&&!(b&&!b.hidden))naRule();return}
  if(typeof G==='undefined'||!G||!G.first||UI.info){if(chip&&chip.dataset.stage)delete chip.dataset.stage;if(document.getElementById('nacard')||document.getElementById('narule'))naClose();return}
  if(!G.na)G.na={stage:1,open:{},told:{}};
  if(chip){const t=naTitle(G.na.stage).split(':')[0];/* the card has the full name; in the bar it took three lines */if(chip.dataset.stage!==t)chip.dataset.stage=t}
  if(document.getElementById('nacard'))return;
  if(G.na.stage===1&&G.phase==='action'&&humanTurn()&&!BF.wave&&!UI.hold&&!BF.sub){const a=recAct(ship(G.cur));G.na.auto=a==='F';uiAct({act:'action',a2:a||'skip'});return}   // stage 1 is about moving: the usual action comes by itself, stage 2 asks for it
  {const b=document.querySelector('#bfbtns [data-bf="brief"]');if(b){b.click();return}}   // the first stage card says the goal: no second Start before it
  if(G.winner){if(!G.na.ended&&!(BF.wave||UI.hold)/* first the last steps on the board */)naEnd();return}
  if(G.phase==='plan'&&G.round>=1&&planSide()>=0&&!UI.hold){
    const s=JSON.stringify(G);if(s!==NA1.last){NA1.last=s;naPut({stage:G.na.stage,G:s})}
    const n=G.na.stage,open=G.na.open[n];
    if(open&&(n===1&&G.round>=2||n===2&&G.round>G.na.from&&(G.myShot>=G.na.from&&G.round>G.myShot||G.round>=G.na.from+4)))return naDone();
    if(!open)return naOpen()}
  naRule()}
document.addEventListener('pointerdown',e=>{const o=document.getElementById('narule');if(o&&!o.contains(e.target)&&G&&G.na){G.na.told[o.dataset.rule]=1;o.remove()}},true);   // a tap on the game itself means: read
setInterval(naTick,250);

// one round further: I end at p, the rival at q; the share of its next ends that my best next move has ahead and in reach (centre to centre: quick, a guide and no promise)
const naSafe=(s,p)=>{const o=Object.assign({},s,p);return dialOf(s).filter(m=>exColor(s,m).c!=='r'&&!rockHits(o,m)).map(m=>finalPose(o,B(s),m)).filter(q=>!offBoard(q,B(s)))};
const naSees=(p,q)=>{const x=q.x-p.x,y=q.y-p.y,c=Math.cos(p.h),n=Math.sin(p.h),f=x*c+y*n;return f>0&&f<=3*RANGE&&Math.abs(y*c-x*n)<=f*.85};
const naNext=(mine,his)=>his.length?mine.reduce((v,p)=>Math.max(v,his.filter(q=>naSees(p,q)).length/his.length),0):0;
// the star of a round without a gold mark: the move after which the next round has the best mark
function naStar(s,v){const k=[G.seed,G.round,s.id,Math.round(s.x),Math.round(s.y)].join();if(NA1.star&&NA1.star.k===k)return NA1.star.v;const foes=enemiesOf(s).map(e=>rivalEnds(e).map(q=>naSafe(e,q))),L=dialOf(s);let top=-1,best=v;
  L.forEach((m,i)=>{if(exColor(s,m).c==='r'||!dialOK(s,m)||rockHits(s,m)||offMat(s,m)||offBoard(finalPose(s,B(s),m),B(s)))return;const p=finalPose(s,B(s),m),mine=naSafe(s,p);if(mine.length<2)return;const x=Math.max(0,...foes.map(l=>l.reduce((n,his)=>n+naNext(mine,his),0)/l.length))-(touchOdds(s,p)[0]||{ch:0}).ch*.3+(i===v?.05:0);if(x>top){top=x;best=i}});
  NA1.star={k,v:best};return best}

// the first game only: the rivals fly where a beginner's marked moves can meet them (they never see the move that was picked). Rules, dice and ships stay. Measured with bench-first-battle.js
var NAK=.2;
{const plan=aiPlan;aiPlan=function(k){plan(k);if(!G.first||k!==1)return;const me=alive().find(s=>s.side===0);if(!me)return;
  const b=B(me),L=dialOf(me),aims=aimMoves(me),safe=L.map((m,i)=>i).filter(i=>exColor(me,L[i]).c!=='r'&&!rockHits(me,L[i])&&!offBoard(finalPose(me,b,L[i]),b)),marked=safe.filter(i=>aims[i]),ends=(marked.length?marked:safe).map(i=>finalPose(me,b,L[i]));if(!ends.length)return;
  for(const s of alive().filter(s=>s.side===1)){const D=dialOf(s),meet=m=>{const p=finalPose(s,B(s),m);return ends.filter(q=>{const r=arcReach(q,b,p,B(s),me.arc);return r&&rangeOf(r.d)<=3}).length/ends.length+NAK*next(p)};
    const mine=ends.map(q=>naSafe(me,q)),next=p=>{const his=naSafe(s,p);return mine.reduce((n,l)=>n+naNext(l,his),0)/mine.length};/* where I can aim at it the round after, too */
    let top=meet(D[s.dial])+.1;D.forEach((m,i)=>{if(exColor(s,m).c==='r'||!dialOK(s,m)||rockHits(s,m)||offBoard(finalPose(s,B(s),m),B(s)))return;const v=meet(m);if(v>top){top=v;s.dial=i}})}}}
