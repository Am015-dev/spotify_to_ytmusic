// ---------- interface ----------
const $=id=>document.getElementById(id);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
Object.assign(UI,{mode:'solo',fac:[0,1],lvl:'normal',size:'ready',draft:{},ex:{},hints:true,pass:null,dieFace:{}});
UI.ex=allEx();// every finished wave is in; the first duel, the sorties and the lessons keep their own ships
try{const st=JSON.parse(localStorage.getItem('na_setup')||'null');if(st){if(!(st.v>=3)){if(st.lvl==='easy')delete st.lvl;if(st.size==='core')delete st.size}// before v3 'easy' and 'core' were our defaults, not a choice
  if(st.v===4&&st.ex&&EXPS.some(e=>st.ex[e.k]))st.ex.wreck=true;// v4 did not know the wreck yet: on once, then the player's choice
  Object.assign(UI,{lvl:st.lvl||'normal',size:st.size||'ready',fac:(st.fac||[0,1]).map(f=>FACTIONS[f]?f:0),ex:st.v>=4?st.ex||{}:Object.assign(UI.ex,(st.ex||{}).clockMin?{clockMin:st.ex.clockMin}:{})})}}catch(e){}
function saveSetup(){try{localStorage.setItem('na_setup',JSON.stringify({v:5,lvl:UI.lvl,size:UI.size,fac:UI.fac,ex:UI.ex}))}catch(e){}}
// a side can be chosen when one of its pilots is in a box that is switched on; else both go back to the first two
function sidesOn(){const on=FACTIONS.map((f,i)=>i).filter(i=>factionPilots(i,UI.ex).length);if(UI.fac.some(f=>!on.includes(f)))UI.fac=[0,1];return on}
function announce(t){const el=$('live');if(el)el.textContent=t}
// which human side is planning right now (hot-seat hides the other side's dials behind a pass screen)
function planSide(){if(!G||G.phase!=='plan')return -1;const net=(typeof NET!=='undefined'&&NET.on);for(const k of [0,1])if(isHuman(k)&&!planDone(k)&&(!net||k===NET.mySide&&planShips(k).length))return k;return -1}
function humanTurn(){const k=sideToAct();return k>=0&&isHuman(k)&&(typeof NET==='undefined'||!NET.on||k===NET.mySide&&(netOwn()==null||netOwn()===actOwn(k)))}
function refresh(){render();schedule()}
function render(){syncMat();if(typeof netTick==='function')netTick();try{hpMark()}catch(e){}
  if(G&&G.winner&&UI.wonSnd!==G.seed){UI.wonSnd=G.seed;if(!G.tut&&(isHuman(0)||isHuman(1)))try{localStorage.setItem('na_fin','1')}catch(e){}sfx('win');if(G.sortie!=null&&soloSide()===0&&G.winner==='P1'){const c=campaign();c.i=Math.max(c.i,Math.min(SORTIES.length,G.sortie+1));c.won++;saveCampaign(c)}if(typeof campDone==='function'&&campOn()){if(ANIM){const fin=()=>{if(typeof BF!=='undefined'&&BF.wave)setTimeout(fin,400);else campDone()};setTimeout(fin,2200)}else campDone()}else if(ANIM)setTimeout(()=>{UI.stats=true;render()},2200)}
  attackWatch();flowWatch();trackStats();if(V3.on)sync3D();else render2D();renderFlow();renderPrompt();renderShipCard();renderRoster();renderLog();renderModal();renderDock();renderCoach()}
// ---- step bar ----
function renderSteps(){renderRoad()}
// ---- dial picker ----
// K-turn icon: up the left leg, over the top, DOWN the right leg; the head points backwards (the ship ends facing the way it came)
var KICO='<svg class="kico" viewBox="0 0 16 16" width="1em" height="1em" aria-hidden="true"><path d="M4 15V6.5a4 4 0 0 1 8 0V10" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/><path d="M8.6 9.4h6.8L12 14.6z" fill="currentColor"/></svg>';
// owner rule (22 Dec, replaces 12 Nov): move arrows never turn with the ship; like a printed dial, forward is up and left is the pilot's left.
// shipDeg(s): clockwise degrees from screen-up to the ship's nose as seen now (3D camera if on, else the flat top-down board).
function shipDeg(s){if(!s)return 0;const f={x:Math.cos(s.h),y:Math.sin(s.h)};
  try{if(typeof V3!=='undefined'&&V3.on&&V3.camera&&typeof W==='function'){V3.camera.updateMatrixWorld();const a=W(s.x,s.y).project(V3.camera),b=W(s.x+f.x*30,s.y+f.y*30).project(V3.camera);const dx=b.x-a.x,dy=-(b.y-a.y);if(Math.hypot(dx,dy)>1e-6)return Math.round(Math.atan2(dx,-dy)*180/Math.PI)}}catch(e){}
  return Math.round(Math.atan2(f.x,f.y)*180/Math.PI)}
function rotIco(ic){return `<i class="mva" data-deg="0" style="display:inline-block;font-style:normal">${ic}</i>`}
// loop icons: out along the bank, then the head points back to where the ship came from
var LICO=d=>`<svg class="kico" viewBox="0 0 16 16" width="1em" height="1em" aria-hidden="true"><g${d<0?' transform="translate(16 0) scale(-1 1)"':''}><path d="M3 15V10.500C3 6 6 3 11.500 2.500 14 5 12 7.500 9.500 9" fill="none" stroke="currentColor" stroke-width="2.200" stroke-linecap="round" stroke-linejoin="round"/><path d="M6 12l1.800-5.600 3.600 4.200z" fill="currentColor"/></g></svg>`;
var HICO=d=>`<svg class="kico" viewBox="0 0 16 16" width="1em" height="1em" aria-hidden="true"><g${d<0?' transform="translate(16 0) scale(-1 1)"':''}><path d="M3 15V4H12V9" fill="none" stroke="currentColor" stroke-width="2.200"/><path d="M8.600 8.800h6.800L12 14z" fill="currentColor"/></g></svg>`;
const COLS=[['T',-1,'↰'],['B',-1,'↖'],['S',0,'↑'],['B',1,'↗'],['T',1,'↱'],['K',0,KICO],['L',-1,LICO(-1)],['L',1,LICO(1)],['H',-1,HICO(-1)],['H',1,HICO(1)],['V',-1,'↙'],['V',0,'↓'],['V',1,'↘']];
const COLW=['Turn left','Bank left','Straight','Bank right','Turn right','K-turn','Loop left','Loop right','Half roll left','Half roll right'];
const dialCols=(C,d)=>C.filter((c,i)=>i<6||d.some(m=>m.t===c[0]&&m.d===c[1]));// special moves only where a ship has them
function dialGrid(s,sug){const d=dialOf(s);const pick=UI.draft[s.id];const CL=dialCols(COLS,d),has=CL.map(([t,dd])=>d.some(m=>m.t===t&&(m.d||0)===dd&&m.s>0));
  let h=`<table class="dial" role="grid" aria-label="Maneuver dial: rows are speeds, columns are directions"><thead><tr><th class="sp">speed</th>${CL.map((c,i)=>`<th class="cw">${has[i]?COLW[COLS.indexOf(c)]:''}</th>`).join('')}</tr></thead><tbody>`;
  for(let sp=5;sp>=1;sp--){let row='';let any=false;for(const [t,dd,ic] of CL){const i=d.findIndex(m=>m.s===sp&&m.t===t&&(m.d||0)===dd);
      if(i<0){row+='<td></td>';continue}any=true;const m=exColor(s,d[i]);const bad=m.c==='r'&&s.stress;
      row+=`<td><button class="mv ${m.c} ${pick===i?'on':''} ${sug===i&&UI.hints?'sugg':''}" data-dial="${i}" data-ship="${s.id}" title="${bad?'Stressed ships cannot fly red maneuvers':mvWords(m)+' · '+colWords(m.c)}" aria-label="${mvWords(m)}, ${m.c==='r'?'red':m.c==='g'?'green':'white'}${sug===i&&UI.hints?', recommended':''}"><b class="mvic">${rotIco(ic)}</b><small>${sp}</small>${sug===i&&UI.hints?'<em class="rs">★</em>':''}${offMat(s,d[i])?'<em class="om">off mat!</em>':rockHits(s,d[i])?'<em class="rk">rock!</em>':''}</button></td>`}
    if(any)h+=`<tr><th>${sp}</th>${row}</tr>`}
  return h+'</tbody></table>'}
// the result line for the player reading it: "You win/lose: …" in a solo or online game, the neutral line in hot-seat or watch
function winLine(){const me=soloSide();if(!G||!G.winner||me<0||G.winner==='draw')return G?G.winText:'';const won=G.winner==='P'+(me+1);
  const why=G.ms&&!/^Time/.test(G.winText)?G.winText.replace(/^.*? wins: /,'').replace(/\.$/,''):/^Draw: both squadrons/.test(G.winText)?'both squadrons fell together':/^Time/.test(G.winText)?'on points destroyed when time ran out':won?'every enemy ship is destroyed':G.ships.filter(s=>s.side===me&&!s.token).length===1?'your ship is destroyed':'all your ships are destroyed';
  return `${won?'You win':'You lose'}: ${why}.`}
var SUGFIGHT=1,SUGSTR=.2;
function suggestDial(s){if(s.huge)return hugePlan(s,true);const dk=alive().filter(x=>x.side===s.side&&x!==s&&UI.draft[x.id]!=null).map(x=>x.id+':'+UI.draft[x.id]).join(',');
  // the cache key carries the game, every ship's pose and stress and the rocks: a ★ worked out for another game or for poses still flying is never reused
  const ck=[G.round,s.id,s.stress?1:0,dk,alive().map(x=>x.id+'@'+Math.round(x.x*10)+','+Math.round(x.y*10)+','+Math.round(x.h*1000)).join(';'),G.rocks.map(o=>Math.round(o.x)+','+Math.round(o.y)).join(';')].join('|');
  if(UI.sugCache&&UI.sugCache.g===G&&UI.sugCache.k===ck)return UI.sugCache.v;const anySafe=dialOf(s).some(m=>!unsafeMv(s,m));const lv={samples:10,noise:0,look:1};/* the ★ is the strong planner's pick (bench-sugg.js: a player who always follows it wins about half or more) */
  // wingmen whose dials are already set: don't suggest ending on top of them
  const friends=alive().filter(x=>x.side===s.side&&x!==s&&UI.draft[x.id]!=null).map(x=>({s:x,p:finalPose(x,B(x),dialOf(x)[UI.draft[x.id]])}));
  const save=G.rng;G.rng=((G.round|0)*2654435761+[...String(s.id)].reduce((h,ch)=>(h*31+ch.charCodeAt(0))>>>0,7))>>>0;/* same position, same suggestion */const enemyPoses=enemiesOf(s).map(e=>[e,enemyGuess(e,lv.samples)]);let best=0,bv=-1e9;const sc=[];
  dialOf(s).forEach((m,i)=>{const p=finalPose(s,B(s),m),c=exColor(s,m);let v=scorePose(s,p,c,enemyPoses,friends,lv);
    if(v>-500&&!offBoard(p,B(s))){let nx=-1e9,safe=0;for(const m2 of dialOf(s)){if(exColor(s,m2).c==='r'&&(s.stress||c.c==='r'))continue;const p2=finalPose(p,B(s),m2);if(offBoard(p2,B(s)))continue;safe++;let t=0;for(const [e,ps] of enemyPoses)t+=threatTo(s,p2,e,ps[0]);nx=Math.max(nx,t)}v+=Math.max(0,nx)*.7;if(safe===0)v-=300;else if(safe<3)v-=(3-safe)*6}/* never steer into a corner where next round's moves all leave the mat *//* look one round ahead, like the hard rival */
    // a suggestion must be safe first: never a blocked red, an asteroid only when every move touches one, and don't park beside a rock (next round's moves would all clip it)
    if(c.c==='r'&&s.stress)v-=1e6;
    if(offBoard(p,B(s)))v+=G.ms&&msFleeOK(s,p)?2e6:-1e6;/* never suggest leaving the mat, unless that wins the mission */if(!dialOK(s,m))v-=3e6; if(m.t==='S'&&c.c!=='r')v+=SUGSTR;/* tie-break: a plain straight that stays on the mat */
    // a suggestion for a new player should look for a fight: reward ending with an enemy (where it is now) inside the arc, closer is better; a red move costs next round's action
    {let best=0;for(const e of enemiesOf(s)){const r=arcReach(p,B(s),e,B(e),s.arc);if(r){const rg=rangeOf(r.d);if(rg<=3)best=Math.max(best,rg===1?1:rg===2?.8:.5)}}v+=SUGFIGHT*best;if(c.c==='r')v-=1.5}

    // bumping costs the action: avoid enemies that are still parked there (they move after us) or likely to arrive first
    {const P=corners(p,B(s));for(const [e,poses] of enemyPoses){if(psOf(e)>=psOf(s)){if(polyOverlap(P,corners(e,B(e))))v-=8}else v-=8*poses.filter(q=>polyOverlap(P,corners(q,B(e)))).length/Math.max(1,poses.length)}}
const rk=rockHits(s,m);if(rk)v-=400*rk;if(anySafe&&unsafeMv(s,m))v-=1e6;/* hard rule: never a rock, the edge or a blocked red while a safe move exists *//* a rock costs more than any move that stays clear and on the mat */
    else{const P=corners(p,B(s));const near=Math.min(...G.rocks.map(o=>{const R=rockPoly(o);return Math.min(...P.map(q=>polyPointDist(q,R)))}),1e9);if(near<30)v-=(30-near)/6}
    sc[i]=v;if(v>bv){bv=v;best=i}});G.rng=save;
  UI.sugCache={g:G,k:ck,v:best,sc};return best}
function poseReport(s,m){const p=finalPose(s,B(s),m);const b=B(s);const bits=[];if(offBoard(p,b))return '<b class="bad">Flies off the battlefield: the ship would be destroyed!</b>';
  if(G.rocks.some(o=>polyOverlap(corners(p,b),rockPoly(o))))bits.push('<b class="bad">lands on an asteroid (damage roll, no action, no shot)</b>');
  else if(tplPoints(s,b,m,4).some(q=>G.rocks.some(o=>polyPointDist(q,rockPoly(o))<=TPL_W/2)))bits.push('<b class="bad">clips an asteroid (damage roll, no action)</b>');
  for(const e of enemiesOf(s)){const r=arcReach(p,b,e,B(e),s.arc);if(r&&rangeOf(r.d)<=3)bits.push(`${esc(e.name)} in your arc at range ${rangeOf(r.d)}`);const q=arcReach(e,B(e),p,b,e.arc);if(q&&rangeOf(q.d)<=3)bits.push(`<span class="warn">you'd be in ${esc(e.name)}'s arc (range ${rangeOf(q.d)})</span>`)}
  if(m.c==='r')bits.push('red: a stress token. No action this turn.');if(m.c==='g'&&s.stress)bits.push('green: clears a stress token');
  return 'If enemies stayed put. '+(bits.join('. ')||'No enemies in reach.')}
// ---- prompt: always one sentence of what to do, then the buttons ----
// the goal and the race, always on top of the dock: who has how many ships and how much hull + shields left
function raceHTML(){if(!G||G.round<1||G.winner)return '';const me=soloSide();const k0=me>=0?me:0;
  const side=k=>{const a=G.ships.filter(s=>s.side===k&&s.alive);const h=a.reduce((x,s)=>x+Math.max(0,s.hull-hullDmg(s)),0),sh=a.reduce((x,s)=>x+s.sh,0);
    return `<b>${me>=0?(k===me?'You':G.fac.length>2?esc(sideName(k)):'Enemy'):esc(sideName(k))}</b> ${ICO['🛩']}${a.length} <span class="h">${tok('hull')}${h}</span>${sh?` <span class="sh">${tok('shield')}${sh}</span>`:''}`};
  return `<p class="race" title="Destroy every enemy ship. Ships, hull and shields left (shields go first)" data-full="Destroy every enemy ship. The numbers are ships, hull and shields left (shields go first).">${[k0].concat(SIDES().filter(k=>k!==k0)).map(side).join(' · ')}</p>`}
function renderPrompt(){const el=$('prompt');if(!el)return;if(!G){el.innerHTML='';return}
  if(G.winner){el.innerHTML=`<h2>${esc(winLine())}</h2><div class="acts"><button class="btn primary" data-a="stats">Debrief</button>${nextSortieBtn()}${campBtn()}<button class="btn" data-a="new">New battle</button></div>`;return}
  if(sumPending()){el.innerHTML=raceHTML()+summaryHTML();return}
  if(UI.hold){if(humanTurn()||planSide()>=0){const ks=UI.holdK.splice(0);UI.hold=null;if(ks.length)setTimeout(()=>{for(const k of ks)k()},0)}else{el.innerHTML=raceHTML()+holdHTML();return}}
  const me=humanTurn();let h='';
  if(G.phase==='plan'){const ps=planSide();h=ps<0?watchHTML():planHTML(ps)}
  else if(G.phase==='action'){h=me?actionHTML(ship(G.cur)):watchHTML()}
  else if(G.phase==='target'){h=me?targetHTML(ship(G.cur)):watchHTML()}
  else if(G.phase==='ask'&&G.q){const q=G.q;if(!humanTurn())h=`<p class="head">Waiting for ${esc((typeof NET!=='undefined'&&NET.on)?netWho(q.side):sideName(q.side))}…</p>`;else{const A=G.atk;const L=askLine(q),qt=L[1]===q.title,ab=qt?L[0]:L[0].replace(q.title,'').replace(/^: /,'');h=`${qt?'':`<p class="head">${esc(q.title)}</p>`}${['rock','deploy'].includes(q.key)?setupText(q):`${ab?`<p${G.ms?' data-keep':''}>${esc(ab)}</p>`:''}<p data-keep${qt?' class="head"':''}><b>${esc(L[1])}</b></p>`}${A&&['dice','pay','juno','heat','brakk','varn','garrick','munitions'].includes(q.key)?diceRows(A):''}${askButtons(q)}`}}
  else if(G.phase==='damod'){const A=G.atk,d=ship(A.d);h=diceHead(A)+diceRows(A)+`<p class="preview">The defender may tamper with the attack dice first.</p>`;
    if(humanTurn())h+=`<div class="acts col">${exDAMods().map(m=>`<button class="btn" data-act="damod" data-k="${m.k}">${esc(m.l)}<small>${esc(m.d)}</small></button>`).join('')}<button class="btn primary" data-act="damod" data-k="done">Let the attack stand</button></div>`;else h+=`<p class="small muted">${esc(d.name)} is reacting…</p>`}
  else if(G.phase==='amod'||G.phase==='dmod'){const A=G.atk,a=ship(A.a),d=ship(A.d);const r=preview(A);const rk=me?recMod():null;
    h=diceHead(A)+diceRows(A)+`<p class="preview">Right now: <b>${r.hits} hit${r.hits===1?'':'s'}</b>${r.crits?`, <b>${r.crits} crit${r.crits>1?'s':''}</b>`:''}${A.step==='amod'?' before the defence roll':(r.hits+r.crits===1?' gets through':' get through')}${A.step==='amod'?'':` (${r.hits+r.crits?`${esc(shortName(d))} loses ${r.hits+r.crits} shield${r.hits+r.crits===1?'':'s'} or hull`:'no damage'})`}.</p>`;
    if(me){const mods=G.phase==='amod'?atkMods():defMods();const rkFirst=(x,y)=>(y.k===rk)-(x.k===rk);const recMain=rk&&rk!=='done';h+=`<div class="acts col">${mods.slice().sort(rkFirst).map(m=>`<button class="btn${m.k===rk?' rec primary':''}" data-act="${G.phase}" data-k="${m.k}">${m.k===rk?'★ ':''}${esc(m.l)}<small>${esc(m.d)}</small></button>`).join('')}<button class="btn${recMain?'':' primary'}" data-act="${G.phase}" data-k="done">${G.phase==='amod'?'Done: the defender rolls':'Done: take the damage'}${rk==='done'?'<small>★ recommended: nothing left to improve</small>':''}</button></div>`}
    else h+=`<p class="small muted">${G.phase==='amod'?esc(a.name)+' is modifying its attack…':esc(d.name)+' is defending…'}</p>`;
    h+=DLEG}
  else h=watchHTML();
  el.innerHTML=(typeof netWaitHTML==='function'?netWaitHTML():'')+raceHTML()+h}
function sugTip(s,sug){const m=dialOf(s)[sug];const si=sugInfo(s,sug);let h=`<p class="tip">💡 <b>${mText(m)}</b> (dashed outline): ${si.why}. <span class="${exColor(s,m).c==='r'?'warn':''}">${si.cost}</span>`;
  if(exColor(s,m).c==='r'){const alt=saferAlt(s);if(alt!=null&&alt!==sug)h+=` Safer: <b>${mText(dialOf(s)[alt])}</b> (${exColor(s,dialOf(s)[alt]).c==='g'?'green':'white'}).`}return h+'</p>'}
function setupText(q){const r=recOpt(q);const rock=q.key==='rock';
  return `<div class="acts"><button class="btn primary big" data-a="autoplace">✨ Auto-place<small>Sensible spots for your ${rock?'rocks':'ships'}.</small></button></div>
  ${rock&&G.rocks.length?`<p class="small">Both sides take turns placing ${G.ex.wreck?'the wreck and 3':'6'} asteroids. ${G.rocks.length} ${G.rocks.length===1?'is':'are'} already down: the grey rocks.</p>`:''}${rock?'<p class="small">Flying through an asteroid hurts and skips your action. Shooting past one gives the defender +1 die.</p>':''}
  <p class="small muted"><b>Or place ${rock?'it':'it'} yourself:</b> tap an outlined spot, or pick one below. ${rock?'Columns A-E run from your left. Rows 1-5 run from your edge.':'Spots 1-9 run along your edge, left to right.'} ★ <b>${esc(r.o.l)}</b> is suggested. Why: ${r.why}.</p>`}
// long lists of short choices (asteroid spots A1…E5 and the like) become a compact grid; the spots are laid out like the mat
// [what it is about, the question or order] from a question's title and text: the question is never cut
function askLine(q){if(/\?$/.test(q.title))return [q.text,q.title];const S=String(q.text||'').split(/(?<=[.?!])\s+/).filter(Boolean),i=S.findIndex(x=>/\?$/.test(x)),j=i<0?S.findIndex(x=>/^Choose\b/.test(x)):i;
  const about=S.filter((x,n)=>n!==j).join(' ');return [q.title+(about?': '+about:''),j<0?'Pick one':S[j]]}
function askButtons(q){const bf=typeof BF!=='undefined'&&BF.on;/* roll stops: a slider on the board, a few buttons in the old dock */q=Object.assign({},q,{opts:q.opts.filter(o=>o.sh==null||!bf&&o.sh%(o.b>60?10:5)===0)});const rk=(q.key==='rock'||q.key==='deploy')?recOpt(q).o.k:null;const pri=(o,i)=>rk?(o.k===rk?'primary rec':''):(q.opts.some(x=>x.pri)?o.pri:i===0)?'primary':'';const short=q.opts.length>6&&q.opts.every(o=>String(o.l).length<=14);
  const btn=(o,i,st)=>`<button class="btn ${pri(o,i)}" data-act="ask" data-k="${esc(o.k)}" ${o.p?`data-hov="Q:${i}"`:''} ${st?`style="${st}"`:''} aria-label="${esc(o.l)}">${esc(o.l)}</button>`;
  if(q.key==='rock'&&q.opts.every(o=>/^[A-E][1-5]$/.test(o.l))){let h=`<div class="acts grid" role="group" aria-label="Asteroid spots">`;
    h+=q.opts.map((o,i)=>btn(o,i,`grid-column:${'ABCDE'.indexOf(o.l[0])+1};grid-row:${6-(+o.l[1])}`)).join('');return h+'</div>'}
  if(q.key==='deploy'&&q.opts.every(o=>/^Spot [1-9]$/.test(o.l)))return `<div class="acts grid g9" role="group" aria-label="Deployment spots">${q.opts.map((o,i)=>`<button class="btn ${pri(o,i)}" data-act="ask" data-k="${esc(o.k)}" data-hov="Q:${i}" style="grid-column:${o.l.slice(5)}" aria-label="${esc(o.l)}">${o.l.slice(5)}</button>`).join('')}</div>`;
  if(short)return `<div class="acts tiles">${q.opts.map((o,i)=>btn(o,i)).join('')}</div>`;
  return `<div class="acts col">${q.opts.map((o,i)=>btn(o,i)).join('')}</div>`}
// tapping the mat picks the nearest outlined spot of the current question (asteroid spots, placements)
function matPick(x,y){if(!G||G.phase!=='ask'||!G.q||!humanTurn())return;let best=null,bd=1e9;for(const o of G.q.opts){if(!o.p)continue;const d=Math.hypot(o.p.x-x,o.p.y-y);if(d<bd){bd=d;best=o}}
  if(best&&bd<=(best.b||40)/2+(window.PHN&&PHN.on?80:25)){sfx('click');uiAct({act:'ask',k:best.k})}}
// an eight-sided die drawn as a faceted octahedron (front face, three side facets) with its symbol engraved in the front face;
// when WebGL is on, rendered 3D dice replace the drawing (see makePortraits in three3d.js)
const D8SYM=(()=>{const star=(n,r0,r1)=>{let d='';for(let i=0;i<n*2;i++){const a=i/(n*2)*Math.PI*2-Math.PI/2,r=i%2?r1:r0;d+=(i?'L':'M')+(Math.cos(a)*r).toFixed(3)+' '+(Math.sin(a)*r).toFixed(3)}return d+'Z'};
  const circ=(r,rev)=>`M${r} 0A${r} ${r} 0 1 ${rev?0:1} ${-r} 0A${r} ${r} 0 1 ${rev?0:1} ${r} 0Z`;
  return {hit:star(8,1,.42),crit:star(4,1,.3)+circ(.22,1),focus:'M-1.1 0Q0 -1.05 1.1 0Q0 1.05 -1.1 0Z'+circ(.42,1)+circ(.2),evade:[0,120,240].map(a=>{const p=(r,t)=>{t=(t+a)*Math.PI/180;return (Math.cos(t)*r).toFixed(3)+' '+(Math.sin(t)*r).toFixed(3)};return 'M'+p(.12,-30)+'Q'+p(1.15,-5)+' '+p(1.15,75)+'Q'+p(.72,25)+' '+p(.12,90)+'Z'}).join(''),blank:''}})();
// the token family: the owner's painted icon in a plate whose shape and colour say what it is (focus blue circle, evade green diamond, lock red square,
// stress red triangle, shield and hull in their own outline). The same chip is used on the board, cards, buttons, log lines and help.
const TOKN={focus:'Focus',evade:'Evade',lock:'Target lock',stress:'Stress',shield:'Shields',hull:'Hull'};
function tok(k){return `<i class="tok t-${k}" role="img" aria-label="${TOKN[k]}" title="${TOKN[k]}">${k==='stress'?'!':''}</i>`}
function die(f,k){const c=k==='atk'?['#ff5a6c','#c21830','#7a0a18','#4a0510','#fff3ea']:['#5ff0a0','#1fa45a','#0c5a30','#06331a','#effff5'];const p=D8SYM[f]||'';const id='d'+k+f;
  const sym=p?`<g transform="translate(24 29) scale(8.2)"><path d="${p}" fill="rgba(0,0,0,.55)" fill-rule="evenodd" transform="translate(.09 .11)"/><path d="${p}" fill="${c[4]}" fill-rule="evenodd"/><path d="${p}" fill="none" stroke="rgba(0,0,0,.35)" stroke-width=".08"/></g>`:'';
  return `<span class="die ${k} ${f}" aria-label="${f}"><svg class="d8" viewBox="0 0 48 52" aria-hidden="true"><defs><linearGradient id="${id}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${c[0]}"/><stop offset="1" stop-color="${c[1]}"/></linearGradient></defs>`+
    `<path d="M24 2L45 14L45 38L24 50L3 38L3 14Z" fill="${c[3]}"/><path d="M24 2L45 14L45 38Z" fill="${c[2]}"/><path d="M3 38L3 14L24 2Z" fill="${c[1]}" opacity=".9"/><path d="M45 38L24 50L3 38Z" fill="${c[3]}"/>`+
    `<path d="M24 3.5L43.6 37.2L4.4 37.2Z" fill="url(#${id})"/><path d="M24 3.5L43.6 37.2" stroke="rgba(255,255,255,.55)" stroke-width="1"/><path d="M24 3.5L4.4 37.2" stroke="rgba(255,255,255,.3)" stroke-width="1"/>${sym}</svg><i>${f}</i></span>`}
// consistent inline-SVG icons in place of the emoji on the bar, the dock head and small buttons
const ICO=(()=>{const s=(d,extra)=>`<svg class="ico" viewBox="0 0 20 20" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`;
  return {'🛩':s('<path d="M2 11l7-1 4-7h2l-2 7 5 1v1l-5 1 2 6h-2l-4-6-7-1z" fill="currentColor" fill-opacity=".25"/>'),'📜':s('<path d="M5 3h9a2 2 0 012 2v11a1 1 0 01-1 1H7a2 2 0 01-2-2z"/><path d="M8 7h5M8 10h5M8 13h3"/>'),
    '❔':s('<circle cx="10" cy="10" r="7.5"/><path d="M7.8 7.6a2.3 2.3 0 114 1.6c-.9.7-1.8 1.1-1.8 2.4"/><circle cx="10" cy="14.4" r=".6" fill="currentColor"/>'),'✦':s('<path d="M10 2l2 6 6 2-6 2-2 6-2-6-6-2 6-2z" fill="currentColor" fill-opacity=".3"/>'),
    '🔊':s('<path d="M3 8v4h3l4 3V5L6 8z" fill="currentColor" fill-opacity=".3"/><path d="M13 7.5a3.5 3.5 0 010 5M15.5 5a7 7 0 010 10"/>'),'🔇':s('<path d="M3 8v4h3l4 3V5L6 8z" fill="currentColor" fill-opacity=".3"/><path d="M13 8l4 4M17 8l-4 4"/>'),
    '🎵':s('<path d="M8 15V4l8-2v11"/><circle cx="6" cy="15" r="2" fill="currentColor"/><circle cx="14" cy="13" r="2" fill="currentColor"/>'),'⏩':s('<path d="M3 5l6 5-6 5zM10 5l6 5-6 5z" fill="currentColor" fill-opacity=".35"/>'),
    '💡':s('<path d="M7 13a5 5 0 116 0v2H7z" fill="currentColor" fill-opacity=".2"/><path d="M8 18h4"/>'),'📘':s('<path d="M3 4h5a2 2 0 012 2v11a2 2 0 00-2-2H3zM17 4h-5a2 2 0 00-2 2v11a2 2 0 012-2h5z"/>'),
    '🧭':s('<circle cx="10" cy="10" r="7.5"/><path d="M13 7l-2 4-4 2 2-4z" fill="currentColor"/>'),'⬒':s('<path d="M3 13l7 4 7-4-7-4z"/><path d="M3 9l7 4 7-4-7-4z" fill="currentColor" fill-opacity=".25"/>'),
    'ⓘ':s('<circle cx="10" cy="10" r="7.5"/><path d="M10 9v5"/><circle cx="10" cy="6.3" r=".7" fill="currentColor"/>'),'☰':s('<path d="M4 6h12M4 10h12M4 14h12"/>'),'⚙':s('<circle cx="10" cy="10" r="2.6"/><path d="M10 2.5v2.2M10 15.3v2.2M2.5 10h2.2M15.3 10h2.2M4.7 4.7l1.6 1.6M13.7 13.7l1.6 1.6M4.7 15.3l1.6-1.6M13.7 6.3l1.6-1.6"/><circle cx="10" cy="10" r="5.4"/>')}})();
const ICORE=new RegExp('('+Object.keys(ICO).join('|')+')\\uFE0F?','g');
function iconize(root){(root||document).querySelectorAll('.gx-bar .btn,.gx-dock-head .gx-ibtn,.viewbar .btn,.gx-reopen,#shipcard .more,#coach .adv b').forEach(el=>{if(!ICORE.test(el.innerHTML)){ICORE.lastIndex=0;return}ICORE.lastIndex=0;
  const w=document.createTreeWalker(el,4);const ns=[];while(w.nextNode())ns.push(w.currentNode);ns.forEach(n=>{if(!ICORE.test(n.nodeValue)){ICORE.lastIndex=0;return}ICORE.lastIndex=0;const span=document.createElement('span');span.className='icw';span.innerHTML=n.nodeValue.replace(/[<&>]/g,c=>({'<':'&lt;','&':'&amp;','>':'&gt;'}[c])).replace(ICORE,m=>ICO[m.replace('️','')]||m);n.parentNode.replaceChild(span,n)})})}
if(typeof MutationObserver!=='undefined'){const mo=new MutationObserver(()=>{mo.disconnect();try{iconize()}catch(e){}watchIcons()});const watchIcons=()=>document.querySelectorAll('.gx-bar,.gx-dock-head,#shipcard,#coach,.viewbar,.gx-reopen').forEach(n=>mo.observe(n,{childList:true,subtree:true,characterData:true}));
  document.addEventListener('DOMContentLoaded',()=>{iconize();watchIcons()});if(document.readyState!=='loading'){iconize();watchIcons()}}
// ---- roster: ship cards ----
function renderRoster(){const el=$('roster');if(!el||!G)return;const me=soloSide();el.innerHTML=SIDES().map(k=>`<div class="fac f${FACTIONS[G.fac[k]].col}"><h3>${me<0?'':k===me?'Your ships · ':'Enemy · '}${esc(sideName(k))}${G.init===k?' <i title="initiative: wins pilot-skill ties">★ initiative</i>':''}</h3><p class="small muted">${esc(FACTION_BIO[G.fac[k]]||'')}</p>`+
  shownShips(k).map(s=>{const T=SHIPS[s.type];const hp=s.hull-hullDmg(s);const ps=psOf(s),at=primary(s),ag=agility(s);const cur=(v,b)=>v!==b?` class="chg" title="base ${b}"`:'';
    const tok=shipTokens(s);
    const art=(typeof paintedShip==='function'&&paintedShip(s))||(typeof shipArt==='function'&&shipArt(s));const fc=FACTIONS[facOf(s)].col;
    return `<div class="card pcard fc${fc} ${s.alive?'':'dead'} ${G.cur===s.id?'on':''}" data-sel="${s.id}"><div class="pc-title"><span class="pc-ps" title="pilot skill">${psOf(s)}</span><b>${esc(s.name)}</b>${PILOTS[s.pilot].uniq?'<span class="pc-uq" title="unique pilot">◆</span>':''}</div>
    <div class="pc-art">${art?`<img src="${art}" alt="" loading="lazy">`:SHIP_SIL}</div><div class="pc-type">${esc(T.n)} <span>· ${esc(FACTIONS[facOf(s)].n)}</span></div>
    <div class="stats">${statSpans(s)}</div><div class="pc-text">
    <p class="bio small muted">${esc(pilotBio(s))}</p>${PILOTS[s.pilot].t?`<p class="ab">${esc(PILOTS[s.pilot].t)}</p>`:''}${s.ups.length?`<p class="ups">${s.ups.map(u=>`<span class="${u.gone?'gone':''}" title="${esc(UPGRADES[u.id].t)}">${esc(UPGRADES[u.id].n)}</span>`).join('')}</p>`:''}
    ${s.dmg.filter(x=>x.up).map(x=>`<p class="crit" title="${esc(DAMAGE[x.c].t)}">✸ ${esc(DAMAGE[x.c].n)}: ${esc(critPlain(x.c,s))}</p>`).join('')}${s.alive&&s.dmg.some(x=>!x.up)?`<p class="small muted"><i class="na-back" aria-hidden="true"></i>${s.dmg.filter(x=>!x.up).length} hull damage</p>`:''}${s.alive&&tok?`<p class="small">${tok}</p>`:''}</div></div>`}).join('')+'</div>').join('')}
const SHIP_SIL='<svg viewBox="0 0 120 60" aria-hidden="true"><path d="M110 30L70 24L52 8H44L50 24L18 26L10 18H6L8 30L6 42H10L18 34L50 36L44 52H52L70 36Z" fill="currentColor" opacity=".5"/></svg>';
function statSpans(s,short){const hp=s.hull-hullDmg(s);const ps=psOf(s),at=primary(s),ag=agility(s);const cur=(v,b)=>v!==b?` class="chg" title="base ${b}"`:'';const L=short?['PS','Atk','Agi','Hull','Shd']:['Skill','Attack','Agility','Hull','Shields'];
  return `<span class="ps${pulse(s,'ps')}" title="pilot skill: higher skill moves later and shoots first"><i>${L[0]}</i> <b${cur(ps,s.ps)}>${ps}</b></span><span class="a${pulse(s,'a')}" title="primary attack: attack dice rolled"><i>${L[1]}</i> <b${cur(at,s.atk)}>${at}</b></span><span class="g${pulse(s,'g')}" title="agility: defense dice rolled"><i>${L[2]}</i> <b${cur(ag,s.agi)}>${ag}</b></span><span class="h${pulse(s,'h')}" title="hull left"><i>${L[3]}</i> ${s.alive?hp:0}/${s.hull}</span><span class="s${pulse(s,'s')}" title="shields left: they soak damage before the hull"><i>${L[4]}</i> ${s.sh}/${s.shMax}</span>`}
function shipTokens(s){const locks=[s.tl,s.tl2].filter(Boolean).map(id=>ship(id)).filter(Boolean);const onMe=G.ships.filter(o=>o.alive&&(o.tl===s.id||o.tl2===s.id));
    return [s.stress?`<span class="warn">stress ${s.stress} (no red moves, no actions)</span>`:'',s.ion?`ion ${s.ion}`:'',s.cloak?'cloaked: +2 agility, cannot attack':'',...TOKWORD(s).map(esc),s.focus?`<span class="tk" data-t="focus">focus ${s.focus}</span>`:'',s.evade?`<span class="tk" data-t="evade">evade ${s.evade}</span>`:'',locks.length?`<span class="tk" data-t="lock">lock → ${locks.map(o=>esc(o.name)).join(', ')}</span>`:'',onMe.length?`locked by ${onMe.map(o=>esc(o.name)).join(', ')}`:'',
      s.flags.juke?'+1 agility (mech)':'',s.flags.allin?'all-in (+1 attack, −1 agility)':'',s.flags.dead?'deadshot ready':'',s.flags.psT!=null&&G.inCombat?`pilot skill ${s.flags.psT} this phase`:'',s.flags.doomed?'<span class="warn">crippled</span>':''].filter(Boolean).join(' · ')}
// the ship that matters right now (selected while planning, the active ship, or attacker and defender) stays visible in the dock
function focusShips(){if(!G||G.winner)return [];const A=G.atk;if(A&&['amod','dmod','damod','ask','target'].includes(G.phase)&&A.a&&A.d&&ship(A.a)&&ship(A.d)&&G.phase!=='target')return [ship(A.a),ship(A.d)];
  if(G.phase==='plan'){const ps=planSide();const s=ps>=0&&UI.sel&&ship(UI.sel);return s?[s]:[]}const c=G.cur&&ship(G.cur);if(c)return [c];const s=UI.sel&&ship(UI.sel);return s?[s]:[]}
function renderShipCard(){const el=$('shipcard');if(!el)return;const ss=focusShips();if(!ss.length){el.innerHTML='';return}
  const one=s=>{const tok=s.alive?shipTokens(s):s.docked==='wait'?'not here yet':s.docked?'docked':'destroyed';const crit=s.dmg.filter(x=>x.up).map(x=>`<span class="crit" title="${esc(DAMAGE[x.c].t)}">✸ ${esc(DAMAGE[x.c].n)}</span>`).join(' ');
    return `<b class="nm" style="color:var(--c${FACTIONS[facOf(s)].col})" title="${esc(PILOTS[s.pilot].t||'')}">${esc(s.name)}</b> <span class="muted small tp">${esc(SHIPS[s.type].n)}</span><div class="row2"><span class="stats">${statSpans(s,G.round>2||ss.length===2)}</span></div>${tok||crit?`<div class="small">${[tok,crit].filter(Boolean).join(' · ')}</div>`:''}`};
  el.innerHTML=ss.length===2?`<div class="shipc two" aria-label="Attacker and defender"><div>${one(ss[0])}</div><div>${one(ss[1])}</div></div>`:`<div class="shipc" aria-label="Selected ship"><button class="btn ghost more" data-gx="d-squads" title="All ship cards">🛩 All</button>${one(ss[0])}</div>`}
// log lines read as short sentences (owner: max ~12 words): "X fires at Y (range 2): 1 hit" -> "X fires at Y. Range 2: 1 hit"
const logT=t=>String(t).replace(/ \(range (\d)([^)]*)\): /,'. Range $1$2: ').replace(/; /g,'. ');
function renderLog(){const el=$('log');if(el&&G)el.innerHTML=G.log.slice(0,300).map(l=>`<li class="s${l.s}">${esc(logT(l.t))}</li>`).join('');const ll=$('lastlog');if(ll)ll.innerHTML=G?G.log.slice(0,2).map(l=>`<div class="s${l.s}" title="${esc(logT(l.t))}">${esc(logT(l.t))}</div>`).join(''):''}
// ---- modals: start screen, pass-the-device, rules, stats ----
function renderModal(){const el=$('modal');let h=typeof netModalHTML==='function'?netModalHTML():'';if(h){el.innerHTML=h;el.classList.remove('hidden');return}
  if(typeof GX!=='undefined'&&GX.app){if(UI.build!=null){const d=GX.drawer('d-build','✎ '+FACTIONS[UI.fac[UI.build]].n+' squadron',$('bbody'),true);$('bbody').innerHTML=builderHTML();if(GX.open!=='d-build')GX.show('d-build')}else if(GX.open==='d-build')GX.close()}
  if(UI.build!=null){if(!(typeof GX!=='undefined'&&GX.app))h=`<div class="dlg">${builderHTML()}</div>`}else if(UI.info)h=UI.msn?missionsHTML():startHTML();else if(UI.stats&&G)h=statsHTML();
  else if(needPass()){const ps=planSide(),who=seatsOf(ps)>1?playerName(ps,planSeat(ps)):sideName(ps);h=`<div class="dlg pass"><h2>Pass the device to ${esc(who)}</h2><p>${seatsOf(ps)>1?'Partners may talk, but nobody shows a dial. ':''}Only ${esc(who)} should look now.</p><div class="acts"><button class="btn primary" data-a="passok">I'm ${esc(who)}: show my ships</button></div></div>`}
  el.innerHTML=h;el.classList.toggle('hidden',!h)}
const bothHuman=()=>G&&isHuman(0)&&isHuman(1)&&!(typeof NET!=='undefined'&&NET.on);// online games never show the pass-the-device screen
function startHTML(){if(typeof tutBtn!=='function'||typeof GXC==='undefined'){clearTimeout(UI.titleT);UI.titleT=setTimeout(()=>{try{if(UI.info)render()}catch(e){}},0)}const saved=load();const camp=campaign();const campOK=UI.fac[0]===0&&UI.fac[1]===1;let done=camp.won>0;try{done=done||!!localStorage.getItem('na_fin')}catch(e){}return `<div class="dlg start" role="dialog" aria-modal="true">${titleHero()}<h1 class="na-title">Nebula Aces</h1><p class="lead">A tactical starfighter duel. Plan every move in secret, then watch them clash.</p><div class="launchbar${NET.on?'':' two'}">${NET.on?'<button class="btn primary na-play" data-a="netopen">Lobby</button>':`<button class="btn ${done?'':'primary '}na-play" data-a="start" data-start="solo" data-first="1">First game: learn in 3 stages</button><button class="btn ${done?'primary ':''}na-play" data-a="start" data-start="${UI.mode}">Play<small>${exShort()}</small></button>`}</div>${NET.on?'':fleetHTML()+sidesHTML()}<div class="row na-sec">${typeof tutBtn==='function'&&done?tutBtn('btn'):''}${NET.on?'':`<button class="btn" data-ms="open">Missions<small>${3+Object.keys(MSN).filter(k=>UI.ex[MSN[k].box]).length} ways to win</small></button>`}
  ${typeof GXC!=='undefined'&&window.CAMPAIGN&&!NET.on?`<button class="btn" data-a="story">Story mode<small>${esc(typeof campLine==='function'?campLine():'')}</small></button>`:''}</div>
  ${campOK&&UI.mode==='solo'&&camp.i>0&&camp.i<SORTIES.length?`<div class="row"><button class="btn" data-a="sortie" data-k="${camp.i}">▶ Continue the campaign<small>Sortie ${camp.i+1}: ${esc(SORTIES[camp.i].title)}</small></button></div>`:''}
  <details class="na-opts" ${UI.optsOpen?'open':''}><summary>More options</summary>
${UI.optsOpen?`  <h3>Mode</h3><div class="row">${[['solo','Me vs computer'],['hot','Two players, one screen'],['team','Two partners vs computer'],['teams','Two against two'],['ai','Watch the computer']].map(([k,l])=>`<button class="btn ${UI.mode===k?'on':''}" data-mode="${k}">${l}</button>`).join('')}</div>
  <h3>Play online</h3>${typeof onlineBlock==='function'?onlineBlock():''}
  <h3>Battle size</h3><div class="row">${SIZES.filter(z=>z.k!=='epic'||epicOn()).map(z=>`<button class="btn ${UI.size===z.k?'on':''}" data-size="${z.k}">${esc(z.n)}<small>${esc(z.d)}</small></button>`).join('')}</div>${readyRow()}
  <h3>Computer skill</h3><div class="row">${['easy','normal','hard'].map(l=>`<button class="btn ${UI.lvl===l?'on':''}" data-lvl="${l}">${l[0].toUpperCase()+l.slice(1)}</button>`).join('')}</div>
  <h3>Game length</h3><div class="row"><button class="btn ${!UI.ex.clockMin?'on':''}" data-a="clock" data-k="0">Fight to the end<small>base rules: until one side has no ships</small></button><button class="btn ${UI.ex.clockMin?'on':''}" data-a="clock" data-k="20">Timed, 20 min<small>tournament style: points destroyed, a tie is a draw</small></button></div>
  ${EXPS.length?`<h3 id="exphead">Expansions</h3><p class="small">${esc(exLine())}</p><div class="row"><button class="btn" data-exall="0">Base box only</button><button class="btn" data-exall="1">All extras</button></div><div class="exps">${EXPS.map(e=>`<button class="ex ${UI.ex[e.k]?'on':''}" data-exk="${e.k}"><b>${UI.ex[e.k]?'✓ ':''}${esc(e.n)}</b><small>${esc(e.d)}</small></button>`).join('')}</div>`:''}
  ${UI.size==='custom'?`<div class="row">${[0,1].map(k=>{const sq=UI.squads&&UI.squads[k];return `<button class="btn" data-a="build" data-k="${k}">✎ ${k?'Opponent':'Your'} squad<small>${sq&&sq.length?`${sq.length} ships · ${squadCost(sq)} pts`:'not built yet (random)'}</small></button>`}).join('')}</div>`:''}
`:''}  </details>
  <div class="acts">${NET.on?'<button class="btn primary" data-a="netopen">🌐 Back to the lobby</button>':''}${saved&&!NET.on?'<button class="btn" data-start="load">Continue saved battle</button>':''}${typeof tutBtn==='function'&&!done?tutBtn('btn'):''/* beside the big First game a second way to learn stands at the foot */}<button class="btn" data-a="rules">How to play</button></div></div>`}
function nextSortieBtn(){if(!G||G.sortie==null||soloSide()!==0)return '';const won=G.winner==='P1';const i=won?G.sortie+1:G.sortie;
  if(won&&i>=SORTIES.length)return '';return `<button class="btn" data-a="sortie" data-k="${i}">${won?'Next sortie ▶':'Fly it again ↻'}<small>${won?esc(SORTIES[i].title):esc(SORTIES[G.sortie].title)}</small></button>`}
function debriefHTML(){finishAtk();const me=soloSide();const so=G.sortie!=null?SORTIES[G.sortie]:null;const won=me>=0&&G.winner==='P'+(me+1);const lost=me>=0&&G.winner&&G.winner!=='draw'&&!won;
  const head=me<0?esc(G.winText):won?(so?so.win:'Victory.'):lost?(so?so.lose:'Defeat.'):'A draw.';const lines=[];
  const sides=me<0?SIDES():[me];for(const k of sides)for(const s of G.ships.filter(x=>x.side===k)){const t=UI.taken[s.id]||0;const ks=UI.kills.filter(x=>x.by===s.id).map(x=>`downed ${esc(ship(x.v).name)} in round ${x.r} with a range-${x.rg} run`);
    const by=UI.kills.find(x=>x.v===s.id);lines.push(`<b>${esc(s.name)}</b> took ${t} hit${t===1?'':'s'}${ks.length?' and '+ks.join(' and '):''}${s.alive?`, and came home with ${s.hull-hullDmg(s)}/${s.hull} hull.`:by?`, then was shot down by ${esc(ship(by.by).name)} in round ${by.r}.`:lostHow(s)}`)}
  const foeLost=G.ships.filter(s=>me>=0&&s.side!==me&&!s.alive&&!UI.kills.some(x=>x.v===s.id));foeLost.forEach(s=>lines.push(`${esc(s.name)}${lostHow(s).replace(/^, (then )?/,' ')}`));
  const hook=so?(won?so.hook:'Regroup and fly this sortie again.'):G.ms&&G.ms.cp?'The campaign goes on: see what this battle changed.':G.ms?'Fly this mission again from the other side, or pick the next one.':'Next sortie: pick a bigger battle size, or switch sides.';
  return `<div class="dlg debrief"><h2>${head}</h2><p class="muted">${esc(winLine())} ${G.round} round${G.round===1?'':'s'}.</p><ul>${lines.map(l=>`<li>${l}</li>`).join('')}</ul>
    <p class="hook">📡 ${esc(hook)}</p><details><summary>Full battle report</summary>${statsTable()}</details>
    <div class="acts">${nextSortieBtn().replace('class="btn"','class="btn primary"')}<button class="btn ${nextSortieBtn()?'':'primary'}" data-a="new">New battle</button><button class="btn" data-a="close">Look at the field</button></div></div>`}
function lostHow(s){const all=[].concat(...Object.values(UI.ev||{}));if(all.some(e=>e.t.startsWith(s.name+' flies off')))return ', then flew off the battlefield and was lost. Watch the edges: a move that ends off the mat destroys you.';return ', and was lost to asteroid or crit damage.'}
function statsTable(){const rows=G.ships.map(s=>{const st=G.stats[s.id]||{shots:0,dmg:0};return `<tr class="${s.alive?'':'dead'}"><td>${esc(s.name)}</td><td>${esc(sideName(s.side))}</td><td>${st.shots}</td><td>${st.dmg}</td><td>${s.alive?`${s.hull-hullDmg(s)}/${s.hull}`:'destroyed'}</td></tr>`}).join('');
  return `<table class="stats"><tr><th>Ship</th><th>Side</th><th>Shots</th><th>Damage dealt</th><th>Hull</th></tr>${rows}</table>`}
function statsHTML(){return debriefHTML()}
// ---- dock (shell): its title always says what is happening; a new human decision re-opens it ----
const NARROW=window.matchMedia?window.matchMedia('(max-width:999px)'):{matches:false};
const PHONE=window.matchMedia?window.matchMedia('(max-width:700px)'):{matches:false};
function renderDock(){const t=$('docktitle');if(!t)return;const pr=$('prompt');const head=pr&&pr.querySelector('.head,h2');
  t.textContent=!G?'Nebula Aces':G.winner?'Battle over':G.round===0?'Setup · '+(head?head.textContent:''):`Round ${roundShown()} · ${['','Planning','Activation','Combat','End'][stepShown()]||''}`;
  if(GX&&GX.app)GX.app.classList.toggle('na-plan',!!(PHONE.matches&&G&&!G.winner&&G.phase==='plan'&&planSide()>=0&&!UI.info));
  const need=G&&!G.winner&&!UI.info&&(planSide()>=0||humanTurn()||!!UI.hold);const sig=need?[G.round,G.phase,G.cur,G.q&&G.q.kid,G.atk&&G.atk.step,!!UI.hold,sumPending()].join('|'):'';
  if(sig&&sig!==UI.needSig&&typeof GX!=='undefined'&&GX.app){GX.showDock();const b=document.querySelector('.gx-dock-body');if(b)b.scrollTop=0}UI.needSig=sig}
if(PHONE.addEventListener)PHONE.addEventListener('change',()=>{render();if(V3.on)resize3D()});
// ---- 2D fallback (no WebGL): a top-down SVG of the field ----
function render2D(){const svg=$('map');if(!svg||!G)return;const F=typeof NET!=='undefined'&&NET.on&&NET.mySide===1,X=x=>F?MATX-x:x,Y=y=>F?y:MAT-y;/* online, side 1 sees the mat from its own edge */let h=`<rect width="${MATX}" height="${MAT}" fill="#0c0a22"/>`;
  for(const o of G.rocks)h+=`<polygon points="${rockPoly(o).map(p=>X(p.x)+','+Y(p.y)).join(' ')}" fill="${o.wreck?'#4d4a52':'#6b5a55'}"${o.wreck?' stroke="#a9a4b4" stroke-width="3"':''}/>`;
  const sel=UI.sel&&ship(UI.sel);if(G.phase==='plan'&&sel&&myPlanShip(sel)){const di=UI.hoverDial!=null?UI.hoverDial:UI.draft[sel.id];if(di!=null){const m=dialOf(sel)[di];h+=`<polyline points="${tplPoints(sel,B(sel),m,4).map(p=>X(p.x)+','+Y(p.y)).join(' ')}" stroke="${m.c==='r'?'#f55':m.c==='g'?'#5f8':'#fff'}" stroke-width="20" stroke-opacity=".4" fill="none"/>`;const fp=finalPose(sel,B(sel),m);h+=`<polygon points="${corners(fp,B(sel)).map(p=>X(p.x)+','+Y(p.y)).join(' ')}" fill="none" stroke="#fff" stroke-dasharray="4 3"/>`}}
  for(const s of G.ships){if(!s.alive)continue;const c=sideCol3(s.side).base;const P=corners(s,B(s));const f=add(s,mul(fwd(s.h),B(s)/2));
    h+=`<g data-ship="${s.id}" class="seat"><polygon points="${P.map(p=>X(p.x)+','+Y(p.y)).join(' ')}" fill="#15122e" stroke="${c}" stroke-width="${G.cur===s.id?5:2.5}"/>${window.PHN&&PHN.on?`<circle cx="${X(s.x)}" cy="${Y(s.y)}" r="70" fill="rgba(0,0,0,0.01)"/>`:''}<line x1="${X(s.x)}" y1="${Y(s.y)}" x2="${X(f.x)}" y2="${Y(f.y)}" stroke="${c}" stroke-width="4"/><text x="${X(s.x)}" y="${Y(s.y)-B(s)/2-6}" text-anchor="middle" font-size="16" fill="#fff">${esc(s.name.split(' ')[0])} ${s.hull-hullDmg(s)}</text></g>`}
  if(G.phase==='ask'&&G.q)G.q.opts.forEach((o,i)=>{if(!o.p)return;const on=UI.hoverAct&&UI.hoverAct.a==='Q'&&UI.hoverAct.i===i;h+=`<polygon points="${corners(o.p,o.b||40).map(p=>X(p.x)+','+Y(p.y)).join(' ')}" fill="none" stroke="#6df" stroke-width="${on?4:1.5}" stroke-dasharray="5 4" opacity="${on?1:.55}"/>`})
  svg.innerHTML=h}
// ---- input: every action goes through gameAct(ds, side) ----
function uiAct(ds){if(typeof isClient==='function'&&isClient()){// a client only sends its choice; the host checks it and runs it
    if(ds.ship&&!ds.act){if(G&&G.phase==='target'&&humanTurn()){const s2=ship(G.cur);const w=weaponsFor(s2).find(w=>w.k==='P'&&w.targets.some(t=>t.id===ds.ship))||weaponsFor(s2).find(w=>w.targets.some(t=>t.id===ds.ship));if(w){netSend({act:'fire',w:w.k,t:ds.ship});return}}if(G&&ship(ds.ship)){UI.sel=ds.ship;render()}return}
    netSend(ds);return}
  return gameAct(ds,(typeof NET!=='undefined'&&NET.on)?NET.mySide:sideToAct())}
function gameAct(ds,side){if(!G)return null;
  if(ds.act==='place')return performMove({act:'place',x:+ds.x,y:+ds.y,h:+ds.h},side);
  if(ds.act==='ask'){const q=G.q,r=performMove({act:'ask',k:ds.k},side);if(r.success&&q&&/^(init|edge)$/.test(q.key)&&(G.auto||[]).includes(side))autoSetup(side);return r}// Auto-place goes on after a real choice
  if(ds.act==='damod')return performMove({act:'damod',k:ds.k},side);
  if(ds.ship&&!ds.act){const s=ship(ds.ship);if(!s)return;if(G.phase==='target'&&humanTurn()){const s2=ship(G.cur);const w=weaponsFor(s2).find(w=>w.k==='P'&&w.targets.some(t=>t.id===s.id))||weaponsFor(s2).find(w=>w.targets.some(t=>t.id===s.id));if(w)return performMove({act:'fire',w:w.k,t:s.id},side)}
    UI.sel=s.id;render();return null}
  if(ds.act==='action'){const mv={act:'action',a:ds.a2};if(ds.arg!=null)mv.arg=['TL','SL','SB'].includes(ds.a2)||/^s\d+$/.test(ds.arg)?ds.arg:+ds.arg/* a ship, or the number of an option */;UI.hoverAct=null;return performMove(mv,side)}
  else if(ds.act==='fire'){return performMove(ds.w==='skip'?{act:'fire',w:'skip'}:{act:'fire',w:ds.w,t:ds.t},side)}
  else if(ds.act==='amod'||ds.act==='dmod'){return performMove({act:ds.act,k:ds.k},side)}
  else if(ds.act==='dials'){const ids=Object.keys(ds.dials);if(G.phase!=='plan'||!ids.every(id=>{const s=ship(id);return s&&s.alive&&s.side===side&&s.dial==null&&validMoves(side).some(v=>v.ship===id&&v.m===ds.dials[id])}))return {success:false};
    let r=null;for(const id of ids)r=performMove({act:'dial',ship:id,m:ds.dials[id]},side);return r}
  return null}
const ICON_PAUSE='<svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true"><rect x="3" y="2" width="3.6" height="12" rx="1" fill="currentColor"/><rect x="9.4" y="2" width="3.6" height="12" rx="1" fill="currentColor"/></svg>',ICON_PLAY='<svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true"><path d="M4 2l10 6-10 6z" fill="currentColor"/></svg>';
function toggleMenu(open){const m=$('more'),b=document.querySelector('[data-a="menu"]');if(!m)return;const on=open!=null?open:!m.classList.contains('open');m.classList.toggle('open',on);m.classList.remove('set');
  if(!m.querySelector('.gx-menu')){const bk=document.createElement('button');bk.type='button';bk.className='btn gx-set-back';bk.textContent='Back to the menu';bk.addEventListener('click',()=>m.classList.remove('set'));
    m.prepend(GX.menuList([['How to play','rules'],['Battle log',()=>GX.show('d-log')],['New game','new']],()=>m.classList.add('set'),()=>toggleMenu(false)),bk)}
  if(b)b.setAttribute('aria-expanded',String(on))}
document.addEventListener('click',e=>{const m=$('more');if(m&&m.classList.contains('open')&&!e.target.closest('[data-a="menu"]')&&(!e.target.closest('#more')||e.target.closest('button:not([data-gx-page],.gx-set-back,[data-gxh],[data-a=snd],[data-a=mus],[data-a=speed],[data-a=pause],[data-a=gfx])')))setTimeout(()=>toggleMenu(false),0)},true);
document.addEventListener('click',e=>{const t=e.target.closest('[data-a],[data-act],[data-dial],[data-sel],[data-start],[data-mode],[data-size],[data-lvl],[data-exk],[data-ship]');if(!t)return;const ds=t.dataset;if(t.disabled)return;if(typeof tutOn==='function'&&tutOn()&&!tutGate({what:'ui',act:ds.act,k:ds.k,a:ds.a,w:ds.w,a2:ds.a2}))return;sfx('click');
  if(ds.mode){UI.mode=ds.mode;render();return}if(ds.size){UI.size=ds.size;saveSetup();render();return}if(ds.lvl){UI.lvl=ds.lvl;saveSetup();render();return}
  if(ds.exk){UI.ex[ds.exk]=!UI.ex[ds.exk];saveSetup();render();return}
  if(ds.start){if(ds.first)naStart();else startGame(ds.start);return}   // R5: no 'New here?' modal; the title has its own Learn button
  if(ds.a&&/^net/.test(ds.a)&&typeof netClick==='function'&&netClick(ds.a,ds.k))return;
  if(ds.dial!=null){UI.draft[ds.ship]=+ds.dial;UI.hoverDial=null;const mine=planShips(planSide());const nxt=mine.find(s=>UI.draft[s.id]==null);if(nxt&&ds.ship===UI.sel)UI.sel=nxt.id;render();return}
  if(ds.sel){UI.sel=ds.sel;render();return}
  if(ds.a==='lock'){const ps=planSide();const dials={};planShips(ps).forEach(s=>dials[s.id]=UI.draft[s.id]);UI.pass=null;sfx('token');uiAct({act:'dials',dials});if(sharedScreen()&&UI.pass==null)UI.pass='-';render();return}
  if(ds.a==='autodial'){planShips(planSide()).forEach(s=>UI.draft[s.id]=suggestDial(s));render();return}
  if(ds.a==='passok'){UI.pass=passKey();render();return}
  if(ds.a==='build'){UI.squads=UI.squads||[[],[]];UI.build=+ds.k;render();return}
  if(ds.a==='bdone'){UI.build=null;render();return}
  if(ds.a==='bclear'){UI.squads[UI.build]=[];saveSquads();render();return}
  if(ds.a==='clock'){UI.ex.clockMin=+ds.k||0;if(!UI.ex.clockMin)delete UI.ex.clockMin;saveSetup();render();return}
  if(ds.a==='brand'){UI.squads[UI.build]=randomSquad(UI.fac[UI.build],100,UI.ex).map(e=>({p:e.p,u:e.u.slice()}));saveSquads();render();return}
  if(ds.a==='close'){UI.stats=false;render();return}
  if(ds.a==='stats'){UI.stats=true;render();return}if(ds.a==='new'){UI.info=true;UI.stats=false;render();return}
  if(ds.a==='snd'){toggleSound();return}if(ds.a==='mus'){toggleMusic();return}if(ds.a==='top'){UI.top=!UI.top;camView(UI.top?'top':'tilt');return}
  if(ds.a==='hints'){UI.hints=!UI.hints;$('hintbtn').textContent=UI.hints?'💡 On':'💡 Off';render();return}
  if(ds.a==='pause'){UI.paused=!UI.paused;$('pausebtn').innerHTML=UI.paused?ICON_PLAY:ICON_PAUSE;$('pausebtn').setAttribute('aria-label',UI.paused?'Resume the computer':'Pause the computer');if(!UI.paused)schedule();return}
  if(ds.a==='look'){cycleLook();return}
  if(ds.a==='gfx'){if(typeof cycleGfx==='function')cycleGfx();return}
  if(ds.a==='menu'){toggleMenu();return}
  if(ds.a==='legend'){const l=document.querySelector('.legend');if(l)l.classList.toggle('open');return}
  if(ds.a==='autoplace'){autoPlaceAll();return}
  if(ds.a==='advise'){UI.advOpen=!UI.advOpen;const b=document.querySelector('.na-adv');if(b)b.setAttribute('aria-expanded',String(UI.advOpen));render();return}
  if(ds.a==='nextround'){UI.sumSeen=G.round-1;if(guideMode()==='auto'&&!tourOff())LS.set('na_tour','1');UI.roadInfo=null;render();return}
  if(ds.a==='hold'){releaseHold();return}
  if(ds.a==='guide'){LS.set('na_guide',guided()?'light':'full');render();return}
  if(ds.a==='recapok'){UI.recapSeen=G.round-1;render();return}if(ds.a==='recapoff'){UI.recapSeen=G.round-1;LS.set('na_recap','off');render();return}
  if(ds.a==='tourskip'){LS.set('na_tour','1');UI.coachOn=null;render();return}
  if(ds.a==='sortie'){startGame('solo',+ds.k);return}
  if(ds.a==='story'){if(typeof storyOpen==='function')storyOpen();else if(typeof GXC!=='undefined')GXC.open();return}
  if(ds.a==='speed'){const s=['slow','normal','fast','tap'];UI.speed=s[(s.indexOf(UI.speed||'normal')+1)%4];AIDELAY={slow:1100,normal:600,fast:220,tap:600}[UI.speed];$('speedbtn').textContent='⏩ '+({slow:'calm',tap:'wait for my tap'}[UI.speed]||UI.speed);return}
  if(ds.act){uiAct(Object.assign({},ds));return}
  if(ds.ship){uiAct({ship:ds.ship})}});
document.addEventListener('mouseover',e=>{if(window.PHN&&PHN.on)return;/* phone: previews come from taps (armed buttons, the dial pop-up), not from hover */const t=e.target.closest('[data-dial],[data-hov]');const nd=t&&t.dataset.dial!=null?+t.dataset.dial:null;const nh=t&&t.dataset.hov?{a:t.dataset.hov.split(':')[0],i:+t.dataset.hov.split(':')[1]}:null;
  if(nd!==UI.hoverDial||JSON.stringify(nh)!==JSON.stringify(UI.hoverAct)){UI.hoverDial=nd;UI.hoverAct=nh;if(V3.on)drawGuides();else render2D();const info=document.querySelector('.dialinfo .mvread');if(info&&G&&G.phase==='plan'&&UI.sel&&ship(UI.sel)){const s=ship(UI.sel);const di=nd!=null?nd:UI.draft[s.id];if(di!=null)info.innerHTML=moveRead(s,di)}}});
document.addEventListener('change',e=>{if(e.target.dataset.fac!=null){UI.fac[+e.target.dataset.fac]=+e.target.value;saveSetup();if(UI.info)render()}});
document.addEventListener('keydown',e=>{if(e.target&&/INPUT|SELECT|TEXTAREA/.test(e.target.tagName))return;if(e.key==='Escape'){UI.stats=false;if(typeof NET!=='undefined'&&NET.on&&NET.inLobby)NET.lobbyMin=true;render();return}
  if(e.key==='p'||e.key==='P'){$('pausebtn').click();return}if(e.key==='t'||e.key==='T'){document.querySelector('[data-a="top"]').click();return}
  if(!G||G.winner||!humanTurn())return;const click=sel=>{const b=document.querySelector(sel);if(b&&!b.disabled){b.click();e.preventDefault()}};
  if(e.key==='Enter')click('#prompt .btn.primary');else if(e.key==='s'||e.key==='S')click('#prompt [data-a2="skip"],#prompt [data-w="skip"]');
  else if(/^[1-9]$/.test(e.key))click(`#prompt .acts button:nth-of-type(${e.key})`)});
function startGame(mode,sortie,first){sidesOn();try{boot3D()}catch(e){}if(typeof NET!=='undefined'&&NET.on)netLeave(true);UI.info=false;UI.stats=false;UI.draft={};UI.pass=null;UI.sel=null;UI.sugCache=null;UI.autoSetup=false;UI.advOpen=false;
  if(mode==='load'){const g=load();if(g){G=g;if(!['plan','over'].includes(G.phase)){G.phase='plan';G.step=1;alive().forEach(s=>s.dial=null);G.atk=null}refresh();if(G.phase==='plan'&&SIDES().every(planDone))beginActivationLater();/* saved after Fly: the round must still be flown */return}}
  UI.mode=mode;const players=mode==='solo'?[{human:true},{human:false,lvl:UI.lvl}]:mode==='hot'||mode==='teams'?[{human:true},{human:true}]:mode==='team'?[{human:true},{human:false,lvl:UI.lvl}]:[{human:false,lvl:UI.lvl},{human:false,lvl:UI.lvl}];
  const squads=customSquads(),team=mode==='team'||mode==='teams';
  if(sortie!=null&&SORTIES[sortie]){const so=SORTIES[sortie];UI.mode='solo';
    newGame({fac:[0,1],players:[{human:true},{human:false,lvl:UI.lvl}],sizeK:so.size||'core',squads:so.sq?so.sq.map(sq=>sq.map(e=>({p:e.p,u:e.u.slice()}))):null,ex:Object.assign({w1:true,w2:true,w3:true},UI.ex.clockMin?{clockMin:UI.ex.clockMin}:{},so.ex||{}),seed:freshSeed()});G.sortie=sortie}
  else if(first){UI.mode='solo';newGame({fac:[0,1],players:[{human:true},{human:false,lvl:'easy'}],sizeK:'core',squads:FIRST_GAME.sq.map(q=>q.map(e=>({p:e.p,u:e.u.slice()}))),ex:Object.assign({},FIRST_GAME.ex),seed:freshSeed()});G.sortie=0;G.first=1}
  else{newGame({fac:UI.fac.slice(),players,sizeK:team&&UI.size==='core'?'std':UI.size==='epic'&&!epicOn()?'ready':UI.size,seats:team?[2,mode==='teams'?2:1]:null,squads,ex:Object.assign({},UI.ex),seed:freshSeed(),choose:true});if(G.ex.clockMin){G.t0=Date.now();lg(-1,`Timed game (tournament style): when ${G.ex.clockMin} minutes are up, the round is finished, then more points destroyed wins; equal points is a draw.`)}}
  resetGuide();UI.pl=null;if(sharedScreen())UI.pass='-';camView('tilt');render()}
// the squads built in the squad builder (battle size "custom"), checked; null = use the battle size's squads
function customSquads(){const custom=UI.size==='custom'&&UI.squads?UI.squads.map((sq,k)=>sq&&sq.length&&sq.every(e=>PILOTS[e.p]&&factionPilots(UI.fac[k],UI.ex).includes(e.p)&&e.u.every((u,j)=>!u||cardOK(u,e.u)&&(!UPGRADES[u].takes||twinFree(slotsOf(e),e.u,j,u))))&&squadCost(sq.map(e=>({p:e.p,u:e.u.filter(Boolean)})))<=100?sq.map(e=>({p:e.p,u:e.u.filter(Boolean)})):null):null;
  return custom&&(custom[0]||custom[1])?[custom[0]||randomSquad(UI.fac[0],100,UI.ex),custom[1]||randomSquad(UI.fac[1],100,UI.ex)]:null}
// ---- squad builder: add pilots, pick upgrades per slot, live points and unique checks ----
try{const q=JSON.parse(localStorage.getItem('na_squads')||'null');if(q)UI.squads=q}catch(e){}
function slotsOf(e){const P=PILOTS[e.p];const out=P.u.slice();(e.u||[]).forEach(u=>{const U=UPGRADES[u];if(U)out.push(...addedSlots(U))});return out}
function usedNames(sq,skip){const n=new Set();sq.forEach((e,i)=>{if(PILOTS[e.p].uniq&&i!==skip)n.add(uname(PILOTS[e.p]));(e.u||[]).forEach(u=>{if(u&&UPGRADES[u].uniq)n.add(uname(UPGRADES[u]))})});return n}
function builderHTML(){const k=UI.build,f=UI.fac[k],sq=UI.squads[k];const cost=squadCost(sq.map(e=>({p:e.p,u:e.u.filter(Boolean)})));const used=usedNames(sq);
  const byShip={};factionPilots(f,UI.ex).forEach(pk=>{(byShip[PILOTS[pk].ship]=byShip[PILOTS[pk].ship]||[]).push(pk)});
  const list=sq.map((e,i)=>{const P=PILOTS[e.p];const slots=slotsOf(e);e.u.forEach((u,j)=>{if(u&&(!cardOK(u,e.u)||UPGRADES[u].takes&&!twinFree(slots,e.u,j,u)))e.u[j]=null});const two=blockedSlots(slots,e.u);{const j=slots.indexOf('Tb');if(j>=0&&!e.u[j])e.u[j]='u_tow'}return `<div class="card"><b>${esc(P.n)}</b> <span class="muted">${esc(SHIPS[P.ship].n)} · PS ${P.ps} · ${pilotCost({p:e.p,u:e.u.filter(Boolean)})} pts</span> <button class="btn ghost" data-bdel="${i}" aria-label="Remove">✕</button>
    <div class="row">${slots.map((sl,j)=>{if(two.has(j))return '';if(lostSlots(e.u.filter(Boolean)).includes(sl)){e.u[j]=null;return ''}const opts=upgradesFor(e.p,UI.ex).filter(u=>slotFits(sl,UPGRADES[u])&&cardOK(u,e.u)&&(!UPGRADES[u].takes||e.u[j]===u||twinFree(slots,e.u,j,u))&&!((sl==='Mo'||sl==='T'||UPGRADES[u].lim)&&e.u.some((x,q)=>x===u&&q!==j)));if(!opts.length)return '';return `<label class="small">${esc(SLOTN[sl]||sl)} <select data-bslot="${i}:${j}">${sl==='Tb'?'':'<option value="">none</option>'}${opts.map(u=>`<option value="${u}" ${e.u[j]===u?'selected':''} ${UPGRADES[u].uniq&&used.has(uname(UPGRADES[u]))&&e.u[j]!==u?'disabled':''}>${esc(UPGRADES[u].n)} (${UPGRADES[u].pts}${UPGRADES[u].takes?', 2 slots':''})</option>`).join('')}</select></label>`}).join('')}</div></div>`}).join('')||'<p class="muted">No ships yet: add pilots below.</p>';
  return `<div class="bld"><p><b class="${cost>100?'bad':''}">${cost} / 100 points</b>${cost>100?' · over the limit!':''}</p>${list}
   <h3>Add a pilot</h3>${Object.keys(byShip).map(t=>`<p class="small"><b>${esc(SHIPS[t].n)}</b><br>${byShip[t].sort((a,b)=>PILOTS[b].ps-PILOTS[a].ps).map(pk=>`<button class="btn tab" data-badd="${pk}" ${PILOTS[pk].uniq&&used.has(uname(PILOTS[pk]))?'disabled':''} title="${esc(PILOTS[pk].t||'No special ability')}">${esc(PILOTS[pk].n)} ${PILOTS[pk].ps}·${PILOTS[pk].pts}</button>`).join(' ')}</p>`).join('')}
   <div class="acts"><button class="btn primary" data-a="bdone" ${cost>100||!sq.length?'disabled':''}>Done</button><button class="btn" data-a="brand">Randomize</button><button class="btn" data-a="bclear">Clear</button></div></div>`}
function saveSquads(){try{localStorage.setItem('na_squads',JSON.stringify(UI.squads))}catch(e){}}
document.addEventListener('click',e=>{const t=e.target.closest('[data-badd],[data-bdel]');if(!t||UI.build==null)return;const sq=UI.squads[UI.build];
  if(t.dataset.badd){sq.push({p:t.dataset.badd,u:[]})}else sq.splice(+t.dataset.bdel,1);saveSquads();render()});
document.addEventListener('change',e=>{const b=e.target.dataset.bslot;if(!b||UI.build==null)return;const [i,j]=b.split(':').map(Number);const en=UI.squads[UI.build][i];en.u[j]=e.target.value||null;en.u.length=Math.min(en.u.length,slotsOf(en).length);saveSquads();render()});
const SAVE='na_save';
function save(){try{if(G&&!(typeof NET!=='undefined'&&NET.on)){if(G.winner)localStorage.removeItem(SAVE);/* a finished battle is not offered again */else if(G.phase==='plan')localStorage.setItem(SAVE,JSON.stringify(G))}}catch(e){}}
function load(){try{const s=localStorage.getItem(SAVE);const g=s?JSON.parse(s):null;return g&&g.v===2?g:null}catch(e){return null}}// saves from older rules versions are ignored
const _refresh=refresh;refresh=function(){_refresh();save()};
if(typeof GX!=='undefined'){GX.init({key:'na'});GX.drawer('d-squads','Squads',$('roster'),true);GX.drawer('d-log','Battle log',$('log'));GX.drawer('d-build','Squad builder',$('bbody'),true);
  GX.onClose=id=>{if(id==='d-build'&&UI.build!=null){UI.build=null;render()}}}
render();
// ---- 3D start-up that can never block the menu (iPhone: a failing/slow GPU must not stop the game) ----
// The menu is already drawn by render() above. 3D starts after the first paint; if it throws, is missing or the GPU is lost,
// the game switches to the flat 2D board and keeps going (state is kept, the menu or battle just redraws).
const BOOT={done:false,tries:0};
function flatMode(why){try{if(V3.r){try{V3.r.dispose()}catch(e){}try{V3.r.forceContextLoss()}catch(e){}}}catch(e){}
  V3.on=false;V3.r=null;document.body.classList.remove('three');document.body.classList.add('flat');console.warn('3D off, flat board:',why);
  try{if(typeof gfxLabel==='function')gfxLabel()}catch(e){}try{render()}catch(e){console.error(e)}}
function boot3D(){if(BOOT.done)return;BOOT.done=true;let ok=false;
  try{ok=init3D()}catch(e){console.warn('3D init failed',e);flatMode('init failed');return}
  if(!ok){document.body.classList.add('flat');try{V3.on=false}catch(e){}}
  else{const cv=document.getElementById('c3');if(cv){cv.addEventListener('webglcontextlost',e=>{e.preventDefault();flatMode('context lost')},false)}}
  try{if(typeof gfxLabel==='function')gfxLabel()}catch(e){}try{render()}catch(e){console.error(e)}}
window.addEventListener('load',()=>{try{soundBtns()}catch(e){}boot3D()});
{// first paint (the menu) first, then 3D; do not wait for the page 'load' (web fonts can hold it back); Launch also starts 3D (startGame)
  const go=()=>setTimeout(boot3D,40);if(window.requestAnimationFrame)requestAnimationFrame(go);else go();setTimeout(boot3D,2500)}

// the start screen's options stay open or closed across re-renders
document.addEventListener('toggle',e=>{if(e.target&&e.target.classList&&e.target.classList.contains('na-opts')&&UI.optsOpen!==e.target.open){UI.optsOpen=e.target.open;render()}},true);

// title scene (R5 review): the nebula painting with the cast in campaign-node frames; you, your coach, the rivals, the bosses
function titleHero(){return '<div class="na-hero" aria-hidden="true"></div>'}
