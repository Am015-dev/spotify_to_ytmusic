// ===================== Tidewake: the First game (PLAYBOOK-MISTAKES chapter 2). Design and texts: ../FIRST-GAME.md =====================
// Four stages against easy rivals on the real board and the real engine. Free choice among all legal moves; one line of help in the tray, a rule the
// first time it matters; Undo; a window at the end of a stage. UI.fg = the running first game: {stage, n my moves in this stage, told, now, win, undo}.
const FG=(function(){
'use strict';
const KEY='tw_first',LAST=4,MOVES={1:4,2:5},WICK={col:3,nm:'Wick'},SABEL={col:2,nm:'Sabel'};
const NEXT={1:'Next: leviathans. The dice wake them, and they sink junks.',2:'Next: two junks on one square. You can sink a rival there, and a rival can sink you.',3:'Next: the whole game. You choose your own start.'};
const saved=()=>{const s=lsGet(KEY,null);return s&&s.stage>=1&&s.stage<=LAST&&s.G&&s.G.ships?s:null},done=()=>lsGet('tw_first_done',0)===1;
const store=()=>{const f=UI.fg;if(f)lsSet(KEY,{stage:f.stage,n:f.n,told:f.told,win:f.win?1:0,G})};
const forget=()=>{try{localStorage.removeItem(KEY)}catch(e){}};
// ---------------------------------------------------------------- the four tables
function begin(stage){const riv=stage<3?[WICK]:[WICK,SABEL],s=defaultSetup();s.mode='me';s.np=riv.length+1;s.variant=null;s.noMon=stage<3;s.exp={rift:0,wave:0,maelstrom:0,cannon:0};
  s.seats.forEach((x,i)=>{x.h=i===0;x.lv='easy';if(i&&riv[i-1])x.col=riv[i-1].col});if(riv.some(r=>r.col===s.seats[0].col))s.seats[0].col=0;
  startGame(s,{fg:{stage,n:0,told:{},undo:[]},game:{players:s.np,seats:s.seats.slice(0,s.np).map(x=>x.h?'human':'ai'),names:['You'].concat(riv.map(r=>r.nm)),lv:s.seats.slice(0,s.np).map(()=>'easy'),exp:s.exp,noMon:stage<3,startLev:stage===4?undefined:3,first:stage===4?1:0}});
  if(stage===4)return;clearTimeout(UI.tm);
  // the junks are set down for you: stage 4 lets you choose
  const at=stage===3?[[3,5,5],[3,5,4],[5,0,1]]:[[3,6,5],[4,0,1]];
  if(stage===3){G.mons.forEach((m,i)=>{const q=[[0,1],[4,5],[5,3]][i];if(q){m.x=q[0];m.y=q[1]}});G.mons.length=3}
  at.forEach((a,i)=>{G.ships[i].x=a[0];G.ships[i].y=a[1];G.ships[i].e=a[2]});G.sp=G.np;G.phase='play';G.cur=G.np-1;G.dice=[1,2];G.turn=0;G.ag=[{h:'turnStart',d:{}}];
  if(stage===3){G.cur=0;G.turn=1;G.step='act';G.ag=[]}   // the first move of stage 3 is made before any roll: Wick waits beside you
  else flow();
  if(stage===2)rise();
  UI.curTurn=0;kitSync();render();store();schedule()}
// stage 2: three leviathans come up, never next to a junk. The race of stage 1 goes on when both junks are still afloat
function rise(){G.opts.noMon=false;G.mgone=G.mgone.filter(x=>x>9);G.mdeck=[];const ids=[0,3,6,1,4,2,5,7,8,9],free=[];
  for(let y=1;y<6;y++)for(let x=1;x<6;x++)if(!cellAt(G,x,y)&&G.ships.every(s=>s.x==null||Math.abs(s.x-x)+Math.abs(s.y-y)>2&&(!s.on||Math.abs(s.on[0]-x)+Math.abs(s.on[1]-y)>2)))free.push([x,y]);
  G.mons=[];for(const id of ids){const k=free.findIndex(q=>G.mons.every(m=>Math.abs(m.x-q[0])+Math.abs(m.y-q[1])>2));if(G.mons.length<3&&k>=0){const q=free[k];G.mons.push({id,k:'L',x:q[0],y:q[1],r:id%4})}else G.mdeck.push(id)}
  if(G.mons.length<3)G.refill=true}
function go(){const s=saved();if(!s){begin(1);return}
  // the saved table exactly as it was left
  begin(s.stage);clearTimeout(UI.tm);kitReset();G=s.G;UI.fg={stage:s.stage,n:s.n||0,told:s.told||{},undo:[],win:!!s.win};UI.sel=null;UI.curTurn=0;kitSync();render();schedule()}
function next(){const f=UI.fg,st=f.stage;if(st>=LAST){begin(1);return}
  if(st===1&&!G.over){UI.fg={stage:2,n:0,told:{},undo:[]};rise();UI.sel=null;kitSync();sfx('leviathan_spawn');render();store();schedule();return}
  begin(st+1)}
// ---------------------------------------------------------------- the line of help: one rule, the first time it matters; at most two in a stage
function due(){const f=UI.fg,s=f.stage,t=f.told,own=(k,text,ring)=>t[k]?null:{k,text,ring};
  if(UI.rollWait)return s===2?own('wake','Roll first. On a <b>6, 7 or 8</b> the leviathans wake and move.','[data-a=roll]'):null;
  if(UI.busy||sideToAct()!==0||G.q)return null;
  if(s===1)return own('goal','<b>Last junk afloat wins.</b> Lay a tile: your junk sails its wake.','[data-a=place]')||own('edge','<b>Off the chart you sink.</b> Turn a tile to change its wake.','[data-a=rot]');
  if(s===2)return own('reach','A leviathan sinks you: swimming onto you, or ahead on your turn. <b>Keep away.</b>');
  if(s===3)return own('share','<b>Wick waits on your square.</b> Your tile moves both junks.','[data-a=rot]')||own('back','A rival\'s tile can move you too. Stop where nobody waits.');
  return G.phase==='setup'?own('start','<b>Tap an edge square to start.</b> Stay away from leviathans.'):G.mons.length>(f.lev||99)?own('six','A leviathan rolled a 6, so <b>a new one rose</b>.'):null}
function line(){const d=due();UI.fg.now=d&&d.k;UI.fg.ring=d&&d.ring;if(G.phase==='play'&&!UI.fg.lev)UI.fg.lev=G.mons.length;return d?d.text:''}
function ring(){document.querySelectorAll('.ruled').forEach(e=>e.classList.remove('ruled'));const f=UI.fg,e=f&&f.ring&&document.querySelector('#ps '+f.ring);if(e)e.classList.add('ruled')}
const mustTurn=m=>{const f=UI.fg;return (f.now==='edge'||f.now==='share')&&!f.turned&&!m.r&&validMoves(0).some(x=>x.a==='place'&&x.r)};
const button=()=>UI.fg.undo.length?'<button class="pb" data-fg="undo">Undo</button>':UI.fg.stage<LAST&&!UI.fg.n?'<button class="pb" data-fg="know">Skip stage</button>':'';
function undo(){const u=UI.fg.undo.pop();if(!u||UI.busy)return;UI.fg.n=u.n;UI.fg.told=u.told;UI.snap={json:u.json};rewindLast()}
// ---------------------------------------------------------------- the end of a stage, in words
function windowHTML(){const f=UI.fg,s=f.stage,last=s===LAST,w=G.over&&(G.over.win||[]).includes(0),out=i=>causeOf(G.ships[i].out).t,sunk=G.ships.findIndex((x,i)=>i&&!x.alive);
  const what=!G.over?`Both junks are still afloat after ${f.n} tiles.`:w?(sunk>0?`You win. ${esc(nm(sunk))} sank: ${esc(out(sunk))}`:'You win: yours is the last junk afloat.'):`You sank: ${esc(out(0))}`;
  return `<div class="prompt" data-stage="${s}"><h4>${last?(w?'You won the whole game':'That was the whole game'):`Stage ${s} of ${LAST} ${G.over&&!w?'lost':'done'}`}</h4><p><b>${what}</b></p><p>${last?'You know every rule of the base game. The Journey brings new pieces, one at a time.':NEXT[s]+(s===1&&G.over?' A new race begins.':'')}</p>
   <div class="row">${last?'<button class="btn pri" data-fg="journey">Sail the Journey</button>':'<button class="btn pri" data-fg="next">Go on</button>'}${G.over&&!w?'<button class="btn" data-fg="again">Try this stage again</button>':last?'<button class="btn" data-fg="title">To the title</button>':''}</div></div>`}
function finish(){const f=UI.fg;f.win=true;UI.sunk=[];if(f.stage===LAST){lsSet('tw_first_done',1);forget()}else store();render()}
// a word after a move that works but is dangerous: about my own tile, said before the rival moves
function comment(m){try{const x=dangers(knowledge(0),0,m)[0];return !x||x.k==='sinks'?'':x.k==='mon'?`That works, but ${levName(x.id)} is close now.`:x.k==='trap'?'That works, but your other tiles have no room there.':x.k==='rival'?`That works, but ${nm(x.i)} can move you from there.`:''}catch(e){return ''}}
// ---------------------------------------------------------------- joins to the table
{const _sg=startGame;startGame=function(s,o){UI.fg=o&&o.fg||null;return _sg.apply(this,arguments)};
 const _ss=showStart;showStart=function(){if(UI.fg){if(!(UI.fg.stage===LAST&&UI.fg.win))store();UI.fg=null}return _ss.apply(this,arguments)};
 const _rs=resumeSaved;resumeSaved=function(){UI.fg=null;return _rs.apply(this,arguments)};
 const _sa=saveAll;saveAll=function(){if(UI.fg){if(G&&!G.over&&!UI.fg.win)store();return}return _sa.apply(this,arguments)};   // the first game never touches the saved real game
 const _cs=clearSave;clearSave=function(){if(!UI.fg)return _cs.apply(this,arguments)};
 const _act=act;act=function(m,seat){const f=UI.fg;if(!f||seat!==0||UI.busy||!G||G.over||m.a==='q')return _act.apply(this,arguments);
  if(m.a==='place'&&mustTurn(m)){PH.toast='Turn the tile first.';sfx('error');phStrip();return false}
  const u={json:JSON.stringify(G),n:f.n,told:Object.assign({},f.told)},say=m.a==='place'&&!legal(m,0)?comment(m):'',now=f.now;f.say=say;f.n++;if(now)f.told[now]=1;f.lev=G.mons.length;
  const r=_act.apply(this,arguments);if(r===false){f.n=u.n;f.told=u.told}else if(m.a!=='start')f.undo.push(u);f.say='';return r};
 const _am=afterMove;afterMove=function(evs){const f=UI.fg;if(f&&f.say){let i=evs.findIndex(e=>e.t==='turn');if(i<0)i=evs.length;evs.splice(i,0,{t:'log',text:f.say,c:''})}return _am.apply(this,arguments)};
 const _sc=schedule;schedule=function(){const f=UI.fg;if(f&&G&&UI.started&&!UI.busy&&G.q&&G.q.kind==='bonus'&&G.q.who===0&&f.stage<LAST){act({a:'q',i:G.q.opts.findIndex(o=>o.h==='bDone')},0);return}   // the tile swap after a sinking comes with the whole game
  if(f&&G&&UI.started&&!UI.busy&&!G.q){if(f.win){clearTimeout(UI.tm);return}if(G.over||MOVES[f.stage]&&sideToAct()===0&&f.n>=MOVES[f.stage]){clearTimeout(UI.tm);finish();return}}return _sc.apply(this,arguments)};
 const _ps=phStrip;phStrip=function(){if(UI.fg&&UI.sel&&UI.sel.r)UI.fg.turned=1;const r=_ps.apply(this,arguments);if(UI.fg)ring();return r}}
let idle=Date.now();for(const e of ['pointerdown','keydown'])addEventListener(e,()=>{idle=Date.now()},true);
// 8 quiet seconds on my turn: a word about the tile I hold. It blocks nothing and goes with the next tap
setInterval(()=>{const f=UI.fg;if(UI.busy)idle=Date.now();if(!f||f.win||f.now||UI.busy||PH.toast||GX.open||hlpSeat()!==0||G.phase!=='play'||f.said===f.n||Date.now()-idle<8000)return;f.said=f.n;PH.toast=hintText();phStrip()},1000);
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-fg]');if(!b||b.disabled)return;e.stopPropagation();sfx('click');const a=b.dataset.fg;
  if(a==='go')go();else if(!UI.fg)return;else if(a==='next'||a==='know')next();else if(a==='again')begin(UI.fg.stage);else if(a==='undo')undo();else if(a==='title')showStart();else if(a==='journey'){showStart();goPage('journey')}},true);
return {go,begin,saved,done,line,button,windowHTML};
})();
