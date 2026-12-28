// The first game in three stages (REVIEWS/first-games-27dec): labels, cards and four one-time lines over the same first battle.
// G.first marks the battle (ui.js startGame), G.na = its stage state (saved with G). Saved copy: localStorage 'na_first' = {stage, G}.
const NA1={names:['','Move','Shoot','Finish the fight'],goal:['',
  'New: moving. Goal: destroy both rival ships. Tap your ship, pick a move, then Fly.',
  'New: shooting. Goal: end a move with a rival ahead of you, and fire.',
  'New: nothing, it is all yours. Goal: destroy the last rival ship and stay alive.'],last:''};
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
function naOpen(){const n=G.na.stage;naCard(naTitle(n),[NA1.goal[n]],[['Start',()=>{G.na.open[n]=1;G.na.from=G.round}],['I know this',()=>{G.na.open[n]=1;if(n<3){G.na.stage=n+1}else naFull()}]])}
function naDone(){const n=G.na.stage,c=naCounts();
  const what=n===1?'You planned round 1 in secret, then both sides moved.':G.myShot>=G.na.from?'You fired your guns in round '+G.myShot+'.':'No clear shot yet: it takes a few turns to line one up.';
  naCard('Stage '+n+' done',[what,'Your hull and shield: '+c.mine+'. Both rivals together: '+c.theirs+'.','Next: '+naTitle(n+1)+'.'],[['Next stage',()=>{G.na.stage=n+1}]])}
function naFull(){naPut(null);naClose();G.first=0;startGame('solo')}
function naEnd(){const c=naCounts(),won=c.ships===0&&c.mine>0;G.na.ended=1;naPut(null);
  naCard(won?'You won!':'Battle over',['Rounds flown: '+G.round+'.','Rival ships destroyed: '+(2-c.ships)+' of 2.','Your hull and shield left: '+c.mine+'.','It ends when one side has no ships. No points here.'],[['Play the full game',naFull]])}
// ---- one line the first time a thing matters, the thing lit ----
const NA_RULES=[
  {id:'cards',when:()=>G.na.stage===1&&G.phase==='plan',say:'Hull and shield: your health. Gun and dodge: your dice.',at:'#bfside section.y .scard'},
  {id:'dial',when:()=>G.phase==='plan'&&!!document.querySelector('#bfdial'),say:'Green moves are easy. Red ones cost your next action.',at:'#bfdial'},
  {id:'stress',when:()=>G.ships.some(s=>s.side===0&&s.stress),say:'Stressed by a red move: no action until a green one.',at:'#bfside section.y .scard'},
  {id:'arc',when:()=>G.na.stage===2&&G.phase==='plan',say:'Guns fire forward, range 1 to 3. Closer hits harder.',at:'.bfring[data-bfship="s1"]'},
  {id:'dice',when:()=>!!document.querySelector('.bfd-r .die'),say:'Red dice attack, green dice dodge. A dodge cancels a hit.',at:'.bfd-r .die'}];
function naRect(sel){const r=[...document.querySelectorAll(sel)].map(e=>e.getBoundingClientRect()).filter(r=>r.width>4&&r.height>4);if(!r.length)return null;
  const l=Math.max(2,Math.min(...r.map(x=>x.left))-4),t=Math.max(2,Math.min(...r.map(x=>x.top))-4);return {left:l,top:t,width:Math.min(innerWidth-2,Math.max(...r.map(x=>x.right))+4)-l,height:Math.min(innerHeight-2,Math.max(...r.map(x=>x.bottom))+4)-t}}
function naRule(){let o=document.getElementById('narule');
  if(!o){const r=NA_RULES.find(r=>!G.na.told[r.id]&&r.when()&&naRect(r.at));if(!r)return;
    o=document.createElement('div');o.id='narule';o.dataset.rule=r.id;o.setAttribute('data-help','');o.innerHTML='<i></i><div><p></p><button type="button">OK</button></div>';o.querySelector('p').textContent=r.say;
    o.querySelector('button').addEventListener('click',e=>{e.stopPropagation();G.na.told[r.id]=1;o.remove()});document.body.appendChild(o)}
  const r=NA_RULES.find(x=>x.id===o.dataset.rule),b=naRect(r.at);if(!b){if(r.id==='dice')G.na.told.dice=1;o.remove();return}   // follows the thing while the camera moves
  const ring=o.firstChild,bub=o.lastChild;Object.assign(ring.style,{left:b.left+'px',top:b.top+'px',width:b.width+'px',height:b.height+'px'});
  const h=bub.offsetHeight,under=b.top+b.height+8;bub.style.top=(under+h<innerHeight-4?under:Math.max(4,b.top-h-8))+'px'}
function naTick(){const chip=document.getElementById('phchip');
  if(typeof G==='undefined'||!G||!G.first||UI.info){if(chip&&chip.dataset.stage)delete chip.dataset.stage;if(document.getElementById('nacard')||document.getElementById('narule'))naClose();return}
  if(!G.na)G.na={stage:1,open:{},told:{}};
  if(chip){const t=naTitle(G.na.stage).split(':')[0];/* the card has the full name; in the bar it took three lines */if(chip.dataset.stage!==t)chip.dataset.stage=t}
  if(document.getElementById('nacard'))return;
  if(G.winner){if(!G.na.ended)naEnd();return}
  if(G.phase==='plan'&&G.round>=1&&planSide()>=0&&!UI.hold){
    const s=JSON.stringify(G);if(s!==NA1.last){NA1.last=s;naPut({stage:G.na.stage,G:s})}
    const n=G.na.stage,open=G.na.open[n];
    if(open&&(n===1&&G.round>=2||n===2&&G.round>G.na.from&&(G.myShot>=G.na.from&&G.round>G.myShot||G.round>=G.na.from+4)))return naDone();
    if(!open)return naOpen()}
  naRule()}
setInterval(naTick,250);
