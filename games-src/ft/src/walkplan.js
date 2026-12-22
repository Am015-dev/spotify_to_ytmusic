// ===================== plan the walk in one tap (F3), end-of-game warning, sale note, Shadow star, lesson wrong-tap feedback =====================
// Hooks live in ui.js (onTile, go, uiAct, buildActs, lineText, render). Rules are untouched: a planned path is played as normal legal step moves.
// Rules are untouched: every drop of a planned path is a normal legal 'step' move, played one by one through go().
const F3={opts:null,plan:null,ends:null,key:'',warned:'',turn:-1,playing:false};
const f3Mine=()=>!!G&&!G.over&&!online()&&G.phase==='turn'&&G.step==='move'&&!!G.move&&!G.q&&!UI.pendDj&&!UI.pendItem&&!G.tut&&!(typeof gdStep==='function'&&gdStep())&&!!me()&&G.cur===me().i&&G.move.hand.length>=2;
const f3Key=()=>G&&G.move?G.turn+'|'+G.round+'|'+G.move.path.join(','):'';
// every ending still reachable from the walk so far: {e,c,n,rem,rv,path} (same counting as the computer's outcomes()).
// n = people of colour c on the end tile after the last drop; rem = people of other colours left there (0 = the tile is claimed);
// rv = revisits (fewer = an easier path to follow). Per ending and colour the 3 best paths: most taken, fewest left, fewest revisits.
function f3Outs(){const mv=G.move;if(!mv)return[];const hc=handCounts(mv.hand);const res={};const path=mv.path.slice();const visits={};let nodes=0;
  const better=(a,b)=>b.n-a.n||a.rem-b.rem||a.rv-b.rv;
  const rec=(at,prev,left)=>{if(nodes++>60000)return;for(const nx of ADJ(at)){if(nx===prev||G.board[nx].block)continue;path.push(nx);
      if(left===1){const had=G.board[nx].m;const vb=visits[nx]||0;for(const c in hc){const pre=had.filter(x=>x===c).length;const extra=Math.min(vb,hc[c]-1);if(pre||extra){const n=pre+extra+1;const rem=had.length-pre+vb-extra;const rv=path.length-new Set(path).size;const key=nx+'|'+c;const ps=path.join('>');const arr=res[key]||(res[key]=[]);if(!arr.some(x=>x.ps===ps)){arr.push({e:nx,c,n,rem,rv,path:path.slice(),ps});arr.sort(better);if(arr.length>3)arr.pop()}}}}
      else{visits[nx]=(visits[nx]||0)+1;rec(nx,at,left-1);visits[nx]--}path.pop()}};
  rec(mv.at,mv.prev,mv.hand.length);return [].concat(...Object.values(res))}
// what an ending is worth: the computer's own evaluation (ai.js evalOutcome) without its random noise, with the exact leftover
function f3Val(o){return evalOutcome(Object.assign({},P(G.cur),{__nz:0}),Object.assign({s:G.move.start},o),o.rem)}
// every ending, best first (value, then people taken, then the simpler path)
function f3Ranked(){const k=f3Key();if(F3.rk===k&&F3.ranked)return F3.ranked;F3.rk=k;const L=f3Outs();for(const o of L)o.v=f3Val(o);L.sort((a,b)=>b.v-a.v||b.n-a.n||a.rv-b.rv);return F3.ranked=L}
// the best ending whose drops the rules really accept (checked on a copy)
function f3Best(){for(const o of f3Ranked()){if(o.steps===undefined)o.steps=f3Try(o,false)||f3Try(o,true);if(o.steps)return o}return null}
// the advice sentence: same tile, number and tribe as the button and the numbered drops
function f3HintText(o){const nm=o.n>1?MPLUR[o.c]:MNAME[o.c];const k=G.board[o.e].k;const tn=typeof TSHORT!=='undefined'?TSHORT[k]:TILEDEF[k].n;const k0=G.move?G.move.path.length:0;const rest=o.path.slice(k0);const again=rest.slice(0,-1).indexOf(o.e);
  return 'Follow drops 1 to '+rest.length+', end on the '+tn+' to take '+o.n+' '+nm+(o.rem===0&&owner(G.board[o.e])==null?' and claim it':'')+(again>=0?' (drop '+(again+1)+' adds one there first)':'')+'.'+(typeof HTAIL!=='undefined'?' '+HTAIL[o.c]:'')+' Then tap ✓.'}
// try the path on a copy: returns the legal step moves, or null
function f3Try(o,wantFirst){const snap=JSON.stringify(G);const sim=UI.sim;UI.sim=1;const steps=[];let ok=false;
  try{let k=0;while(G.move&&k++<40){const vm=validMoves(G.cur).filter(m=>m.act==='step');const nx=o.path[G.move.path.length];const here=vm.filter(m=>m.tile===nx);if(!here.length)break;
      const last=G.move.hand.length===1;const cnt=G.move.hand.filter(x=>x===o.c).length;let m;
      if(last)m=here.find(x=>x.c===o.c);else if(nx===o.e&&cnt>1)m=here.find(x=>x.c===o.c)||here[0];else m=wantFirst?(here.find(x=>x.c===o.c&&cnt>1)||here[0]):(here.find(x=>x.c!==o.c)||here[0]);
      if(!m)break;const r=performMove(m,G.cur);if(!r.success)break;steps.push(m)}
    ok=!G.move&&!!G.act&&G.act.tile===o.e&&G.act.color===o.c&&G.act.n===o.n&&G.board[o.e].m.length===o.rem}catch(e){ok=false}
  G=JSON.parse(snap);UI.sim=sim;return ok?steps:null}
function f3Ends(){const k=f3Key();if(F3.key===k&&F3.ends)return F3.ends;F3.key=k;F3.ends={};if(!f3Mine())return F3.ends;
  for(const o of f3Ranked()){(F3.ends[o.e]=F3.ends[o.e]||[]).push(o)}return F3.ends}
// one way per colour you could take on tile e: its best route
function f3Opts(list){const ok=list.filter(o=>{if(o.steps===undefined)o.steps=f3Try(o,false)||f3Try(o,true);return !!o.steps});const by={};for(const x of ok)if(!by[x.c])by[x.c]=x;return Object.values(by).slice(0,4)}
// points an ending adds now, and why (same counting as the start badges); the path is taken from here on, earlier drops already stand on the board
function f3Pts(o){const ps=scParts(P(G.cur),Object.assign({},o,{s:-1,path:o.path.slice(G.move.path.length-1)})).filter(x=>x[0]>0);return {n:scTotal(ps),why:ps.sort((a,b)=>b[0]-a[0]).slice(0,2).map(x=>x[1]).join(', ')}}
function f3Top(){const st=new Set(UI.pick||[]),at={};for(const o of [].concat(...Object.values(f3Ends()))){if(st.has(o.e))continue;const n=f3Pts(o).n;if(!(at[o.e]>=n))at[o.e]=n}return Object.keys(at).map(k=>[+k,at[k]]).filter(x=>x[1]>0).sort((a,b)=>b[1]-a[1]).slice(0,3)}
function f3Plan(o,opts){const steps=o.steps||f3Try(o,false)||f3Try(o,true);if(!steps){toast('That path does not work. Try another tile.');return}
  F3.opts=opts&&opts.length>1?opts:null;F3.plan={key:f3Key(),e:o.e,c:o.c,n:o.n,steps,path:steps.map(m=>m.tile),o};render()}
function f3Live(){return F3.plan&&F3.plan.key===f3Key()&&f3Mine()?F3.plan:null}
function f3Go(){const pl=f3Live();if(!pl||F3.playing)return;F3.plan=null;F3.playing=true;F3.t0=Date.now();const q=pl.steps.slice();
  const tick=()=>{if(!q.length||!G||!G.move){F3.playing=false;return}const m=q.shift();if(!validMoves(G.cur).some(x=>same(x,m))){F3.playing=false;render();return}try{go(m)}catch(e){F3.playing=false;console.error(e);return}F3.t0=Date.now();setTimeout(tick,ANIM?600/spd():0)};tick()}
// draw: numbered drops on the planned path, a soft ring on every tile where the walk can end
function f3Route(s,path,e){const els=[s].concat(path).map(tileEl);path.forEach((t,k)=>{const el=els[k+1];if(!el)return;const b=document.createElement('i');b.className='f3num';b.textContent=String(k+1);b.setAttribute('aria-hidden','true');b.setAttribute('data-help','');el.appendChild(b)});
  if(els[0])els[0].classList.add('f3start');const le=tileEl(e);if(le)le.classList.add('f3last');
  const pts=els.filter(Boolean).map(el=>{const r=el.getBoundingClientRect();return (r.left+r.width/2).toFixed(1)+','+(r.top+r.height/2).toFixed(1)}).join(' ');
  const sv=document.createElementNS('http://www.w3.org/2000/svg','svg');sv.id='f3line';sv.setAttribute('aria-hidden','true');sv.innerHTML='<defs><marker id="f3ah" viewBox="0 0 10 10" refX="6" refY="5" markerWidth="3.2" markerHeight="3.2" orient="auto"><path d="M0 0L10 5L0 10z" fill="#ffe45c" stroke="#3a1e00" stroke-width="1.2"/></marker></defs><polyline points="'+pts+'" fill="none" stroke="#2a1400" stroke-width="10" stroke-linejoin="round" stroke-linecap="round" opacity=".75"/><polyline points="'+pts+'" fill="none" stroke="#ffe45c" stroke-width="5" stroke-linejoin="round" stroke-linecap="round" marker-mid="url(#f3ah)" marker-end="url(#f3ah)"/>';document.body.appendChild(sv)}
function f3Draw(){document.querySelectorAll('#grid .f3num,#f3line').forEach(x=>x.remove());document.querySelectorAll('#grid .f3end,#grid .f3last,#grid .f3start').forEach(x=>x.classList.remove('f3end','f3last','f3start'));
  if(typeof hlpPreview==='function'&&hlpPreview())return;if(!f3Mine()||F3.playing)return;const pl=f3Live();
  if(pl){f3Route(G.move.at,pl.path,pl.e);
    return}
  const ends=f3Ends();const st=new Set(UI.pick||[]);for(const k in ends){if(st.has(+k))continue;const el=tileEl(+k);if(el)el.classList.add('f3end')}f3Top().forEach(x=>scMark(x[0],x[1]))}
// ---------- the end is announced a round ahead; a sale says what coins are worth ----------
function f3Warn(){if(!G||G.over||G.tut||G.coach||online())return;const t=document.getElementById('trk');const r=t&&t.querySelector('.trk-r');
  const low=G.pl.reduce((a,p)=>p.camels<a.camels?p:a,G.pl[0]);const k=G.endTrig?'last':low.camels<=3?'soon':'';
  if(r){r.textContent=k==='last'?'⏳ Last round':k==='soon'?'Round '+G.round+' · ends soon':'Round '+G.round;r.classList.toggle('f3end-tag',!!k)}
  if(k&&F3.warned!==k+G.seed){F3.warned=k+G.seed;const who=seatName(low)==='You'?'You have':plName(low.nm)+' has';
    const msg=k==='last'?'Last round: the game ends after it':who+' '+low.camels+' camel'+(low.camels===1?'':'s')+' left: the end is near';
    if(me())setTimeout(()=>toast(msg),0)}}
function f3Sold(){if(!G||!G.log||!G.log.length)return;const e=G.log[0];if(!e||e.i===F3.soldN)return;if(/ sells? \d+ different goods for (\d+) coins/.test(e.t)){F3.soldN=e.i;const v=+RegExp.$1;const hp=me();
    if(hp&&G.cur===hp.i)setTimeout(()=>toast('Each coin is 1 point at the end'),0)}}
// the djinn drawer closes at every new turn
function f3Turn(){if(G&&F3.turn!==G.turn){F3.turn=G.turn;UI.pwOpen=false;F3.plan=null;F3.opts=null}}
// Shadows with hints on: a star on the best target
function f3Shadow(){document.querySelectorAll('#grid .f3star,#seats .f3star').forEach(x=>x.remove());if(!G||G.over||!hintsOn()||G.step!=='tribe'||!G.act||G.act.color!=='assassin'||!me()||G.cur!==me().i||(typeof gdStep==='function'&&gdStep()))return;
  const tr=validMoves(G.cur).filter(m=>m.act==='tribe'&&m.kill);if(!tr.length)return;const b=bestKill(me(),tr);if(!b||!b.kill)return;const el=b.kill.tile!=null?tileEl(b.kill.tile):document.querySelector('#seats [data-seat="'+b.kill.pl+'"]');
  if(el){const s=document.createElement('i');s.className='f3star';s.textContent='★';s.setAttribute('aria-hidden','true');s.setAttribute('data-help','');el.appendChild(s)}}
// ---------- the lesson: a wrong tap shakes and says what to tap ----------
function f3Label(st){if(st.who!=='me')return 'Next ▶';const m=st.m;
  if(m.act==='bid')return 'the glowing spot on the bid track';if(m.act==='start'||m.act==='step')return 'the glowing tile';if(m.act==='sell')return 'Sell all';if(m.act==='end')return 'End turn';
  if(m.act==='tribe'&&m.kill&&m.kill.pl!=null)return 'the rival panel at the top';if(m.act==='tribe')return 'Collect';if(m.act==='djinn')return 'the glowing djinn power, then the tile';return 'the glowing button'}
document.addEventListener('click',e=>{try{const st=typeof gdStep==='function'?gdStep():null;if(!st||GD.busy)return;const tgt=e.target.closest&&e.target.closest('[data-tile],[data-seat],[data-mk],[data-dj],[data-mv],[data-ui],[data-sell],[data-chz],[data-pw],.sp-b,#coach button');if(!tgt)return;
  const hl=document.querySelector('.gd-hl');if(hl&&(hl===tgt||hl.contains(tgt)||tgt.contains(hl)))return;if(st.who==='note'&&tgt.closest('#coach'))return;if(tgt.closest('#chz')&&UI.chz)return;
  tgt.classList.remove('f3shake');void tgt.offsetWidth;tgt.classList.add('f3shake');setTimeout(()=>tgt.classList.remove('f3shake'),400);
  if(hl){hl.classList.remove('f3pulse');void hl.offsetWidth;hl.classList.add('f3pulse')}setTimeout(()=>{try{toast('Not that one. Tap '+f3Label(st)+'.')}catch(x){}},30)}catch(x){}},true);

// called from ui.js
function f3TileTap(i){if(F3.playing&&Date.now()-(F3.t0||0)<3000)return true;F3.playing=false;   // a walk that stopped without clearing the flag must not swallow every later tap (iPhone game got stuck)
  try{if(f3Mine()&&!UI.chz){const ends=f3Ends()[i];const vm=validMoves(G.cur);const stepHere=vm.some(m=>m.act==='step'&&m.tile===i);
    if(ends&&ends.length&&!stepHere){const os=f3Opts(ends);if(os.length){f3Plan(os[0],os);return true}}
    if(stepHere){F3.plan=null;F3.opts=null}}}catch(e){console.error(e)}return false}
function f3ActsHtml(){try{const pl=f3Live();if(pl){const nm=pl.n>1?MPLUR[pl.c]:MNAME[pl.c];let h='';
    if(F3.opts)h+=`<div class="arow f3opts" role="group" aria-label="Choose who to take">`+F3.opts.map((x,i)=>`<button class="ab f3opt${x.ps===pl.o.ps&&x.c===pl.c?' on':''}" data-f3opt="${i}" aria-label="Take ${x.n} ${esc(x.n>1?MPLUR[x.c]:MNAME[x.c])}">${mdotHtml(x.c)}<small>${x.n} ${esc(x.n>1?MPLUR[x.c]:MNAME[x.c])}</small></button>`).join('')+`</div>`;
    return h+`<div class="arow f3row"><button class="ab go f3go" data-ui="f3go">✓ Drop along path · take ${pl.n} ${esc(nm)}</button><button class="ab ghost f3x" data-ui="f3x" aria-label="Clear the path">✕</button></div>`}}catch(e){}return ''}
// tap a who-to-take chip: the board shows that path
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-f3opt]');if(!b||!F3.opts)return;e.stopPropagation();const i=+b.getAttribute('data-f3opt');const o=F3.opts[i];if(o)f3Plan(o,F3.opts)},true);
function f3Line(){try{if(F3.playing&&G&&G.move)return 'Dropping along the path…';{const pl=f3Live();if(pl){const w=f3Pts(pl.o);return F3.opts?'Pick who to take, then tap ✓':w.n>0?'+'+w.n+' ('+w.why+'): tap ✓':'Tap ✓ to drop along this path'}}if(f3Mine())return G.move.drops.length?G.move.hand.length+' left: next tile, or a + tile to end on':'Tap a + tile to end there, or drop one by one'}catch(e){}return ''}
// the 'who stays on this tile' chooser sits in the action row at the bottom, never over the goods row or the board
function f3DockChz(){const el=document.getElementById('chz');if(!el||el.hidden||!UI.chz||!G||G.step!=='move'||!G.move||!UI.chz.opts.every(o=>!o.m||o.m.act==='step'))return;
  const ac=document.getElementById('acts');if(!ac)return;const r=ac.getBoundingClientRect();if(!r.width)return;const h=52;const S=(k,v)=>el.style.setProperty(k,v,'important');
  S('left','6px');S('right','6px');S('width','auto');const gb=(document.getElementById('grid')||ac).getBoundingClientRect().bottom;S('top',Math.min(innerHeight-h-2,Math.max(r.top,gb+4))+'px');   // never over the bottom row of tiles when there is room under the grid
  S('padding','2px 6px');S('height',h+'px');S('justify-content','center');S('align-items','center');S('box-sizing','border-box');S('bottom','auto');S('box-shadow','0 0 0 3px #ffd75a');
  if(innerWidth>=700){S('width','max-content');S('right','auto');const w=el.offsetWidth;S('left',Math.round(Math.max(6,Math.min(innerWidth-w-6,r.left+r.width/2-w/2)))+'px')}}   // wide screens: as wide as its buttons, centred on the action row (full width it was an empty bar)
{const pc=placeChz;placeChz=function(){pc.apply(this,arguments);try{f3DockChz()}catch(e){}}}
function f3After(){try{f3Draw();f3Warn();f3Sold();f3Shadow()}catch(e){console.error(e)}}
