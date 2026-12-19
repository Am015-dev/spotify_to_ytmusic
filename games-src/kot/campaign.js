/* ===== Story mode: wires the shared story kit (GXC) to Crown City Smash. Presentation + setup only; the rules never change. ===== */
var CAMPSAVE=null;
function campOn(){return !!(UI.camp&&typeof GXC!=='undefined'&&GXC.active())}
function campLine(){try{if(typeof GXC==='undefined'||!window.CAMPAIGN)return '';const p=GXC.progress(),ch=window.CAMPAIGN.chapters,n=ch.filter(c=>p.ch[c.id]&&p.ch[c.id].beaten).length;return n?n+' of '+ch.length+' chapters done':ch.length+' chapters, 4 bosses, perks to earn'}catch(e){return ''}}
function campStartBtn(){if(typeof GXC==='undefined'||!window.CAMPAIGN)return '';return `<button class="btn camp" data-camp="open"> Story mode<small>${esc(campLine())}</small></button>`}
function campMe(){return G?G.pl.find(p=>p.human):null}
function campMyIdx(){const m=campMe();return m?m.i:0}
/* starting perks (relic unlocks) the player owns; the simulator passes the chapter index instead of a save */
function campRelics(){try{const ch=window.CAMPAIGN.chapters;if(typeof CAMPSIM==='number')return ch.slice(0,CAMPSIM).flatMap(c=>(c.unlock||[]).filter(u=>u.type==='relic').map(u=>u.id));
  return GXC.unlocked().filter(u=>u.type==='relic').map(u=>u.id)}catch(e){return []}}
const CAMP_RELIC={spark:'Portal Spark: +2 energy',fans:'Fan Club: +1 star',hide:'Iron Hide: +2 hearts',claw:'Crown Claw: a free power card'};
function campTake(p,id){/* move a Keep card from the deck (or a random Keep card when id is '*') to p */
  const k=G.deck.findIndex(c=>id==='*'?(CARDS[base(c)]&&CARDS[base(c)].t==='K'&&CARDS[base(c)].c<=5):base(c)===id);if(k>=0){p.cards.push(G.deck.splice(k,1)[0]);return true}return false}
/* called inside newGame, after the table is built and before the first turn */
function campSetup(){const d=UI.camp;if(!d||!G||G.mode!=='solo')return;const s=d.setup||{},rv=s.rival;
  let boss=G.pl.find(p=>p.m===rv&&!p.human);
  if(!boss){const ai=G.pl.filter(p=>!p.human);boss=ai[rnd(ai.length)];boss.m=rv;boss.edeck=shuffle(evoDeckOf(rv))}
  const me=G.pl.find(p=>p.human),ais=G.pl.filter(p=>!p.human);
  ais.forEach(p=>{p.lvl=d.opponent.aiLevel;if(s.rivalsHp)p.hp=s.rivalsHp;if(s.rivalsEn)p.en=s.rivalsEn;if(s.rivalsVp)p.vp=s.rivalsVp});
  if(s.rivalHp)boss.hp=s.rivalHp;/* a gentler (or tougher) rival */
  if(me){if(s.youVp)me.vp=s.youVp;if(s.youEn)me.en=s.youEn;if(s.youHp)me.hp=s.youHp;if(s.youCard)campTake(me,s.youCard)}
  G.bossSeat=boss.i;G.camp=d.id;G.campR=1;const t=d.twist;G.twist=t?{id:t.id,param:t.param,every:t.every||1}:null;
  if(t){if(t.id==='boss-energy'||t.id==='rivals-rich')(t.id==='boss-energy'?[boss]:ais).forEach(p=>p.en=t.param);else if(t.id==='boss-stars')boss.vp=t.param;else if(t.id==='boss-in-city')G.city=boss.i;
    else if(t.id==='boss-hp')boss.hp=t.param;else if(t.id==='glass'&&me)me.hp=t.param;
    else if(t.id==='extra-brainjack'&&G.xp!=='base')boss.mb+=t.param;
    else if(t.id==='boss-card'){if(campTake(boss,t.param))refill()}}
  const rel=me?campRelics():[];if(me){if(rel.includes('spark'))me.en+=2;if(rel.includes('fans'))me.vp+=1;if(rel.includes('hide'))me.hp+=2;if(rel.includes('claw')&&campTake(me,'*'))refill()}
  lg(-1,`Story: ${d.title}. ${d.opponent.name} is the rival.${t?' '+t.text:''}${rel.length?' Your perks: '+rel.map(r=>CAMP_RELIC[r]).filter(Boolean).join(', ')+'.':''}`)}
/* chapter events: round events fire when a new round starts, boss abilities at the start of the boss's own turn */
function campHurt(p,n,why){if(!p.alive||p.hp<=1)return;const d=Math.min(n,p.hp-1);p.hp-=d;fx(p.i,'-'+d+'♥ '+why,'hurt')}
function campRound(){const t=G.twist,al=G.pl.filter(p=>p.alive);if(!t||(G.turn-1)%t.every)return;
  if(t.id==='quake'){al.forEach(p=>campHurt(p,t.param||1,'quake'));lg(-1,'Tremor! Every monster loses a heart (never the last one).')}
  else if(t.id==='surge'){al.forEach(p=>{p.en+=t.param||1;fx(p.i,'+'+(t.param||1)+'⚡','energy')});lg(-1,'Power surge: every monster gains energy.')}
  else if(t.id==='meteor'){const q=G.pl[G.city];if(q&&q.alive){campHurt(q,t.param||2,'meteor');lg(-1,`A meteor hits Downtown: ${mname(q)} is struck.`)}}
  else if(t.id==='parade'){const lo=Math.min(...al.map(p=>p.vp)),q=al.filter(p=>p.vp===lo);q.forEach(p=>{p.vp+=1;fx(p.i,'+1★ parade','star')});lg(-1,'Monster parade: the monsters with the fewest stars gain 1.')}
  else if(t.id==='riot'){const hi=Math.max(...al.map(p=>p.vp));if(hi>0){al.filter(p=>p.vp===hi).forEach(p=>{p.vp-=1;fx(p.i,'-1★ riot','hurt')});lg(-1,'Riot! The leader loses a star.')}}
  else if(t.id==='blackout'){if(G.market.length){G.disc.push(...G.market);G.market=[];refill();lg(-1,'Blackout: the shop is cleared and restocked.')}}
  else if(t.id==='tax'){al.filter(p=>p.en>=6).forEach(p=>{p.en-=2;fx(p.i,'-2⚡ tax','hurt')});lg(-1,'City tax: monsters holding 6+ energy pay 2.')}
  else if(t.id==='crowd-boss'){const b=G.pl[G.bossSeat];if(b&&b.alive){b.vp+=1;fx(b.i,'+1★ fans','star');lg(-1,`${mname(b)}'s fans cheer: +1 star.`)}}}
function campBossTurn(){const t=G.twist,b=cur();if(!t||b.i!==G.bossSeat||!b.alive)return;
  if(t.id==='boss-regen'&&b.hp<maxhp(b)){const n=Math.min(t.param||1,maxhp(b)-b.hp);b.hp+=n;fx(b.i,'+'+n+'♥ regen','heal')}
  else if(t.id==='boss-income'){b.en+=t.param||1;fx(b.i,'+'+(t.param||1)+'⚡','energy')}}
{const _st=startTurn;startTurn=function(){try{if(G&&G.camp&&G.twist&&!G.winner){const ex=G.xturn&&G.xturn.extra;if(G.turn!==G.campR){G.campR=G.turn;campRound()}if(!ex)campBossTurn()}}catch(e){console.error(e)}return _st.apply(this,arguments)}}
{const _ng=newGame;newGame=function(){if(!UI.campNext)UI.camp=null;UI.campNext=false;return _ng.apply(this,arguments)}}
function campStart(def){const s=def.setup||{},sv={n:UI.n,mon:UI.mon,xp:UI.xp,evo:UI.evo,ex:UI.ex,lvl:UI.lvl};
  if(!CAMPSAVE)CAMPSAVE={hints:UI.hints};
  const xp=s.xp||'base',pool=MONS.map((m,k)=>k).filter(k=>xp!=='base'||k<6);
  let mon=campMon();if(mon===null||mon===s.rival)mon=sv.mon;if((!pool.includes(mon)&&!campRoster().includes(mon))||mon===s.rival)mon=pool.find(k=>k!==s.rival);
  UI.n=s.n||2;UI.mon=mon;UI.xp=xp;UI.evo=!!s.evo;UI.ex=Object.assign({},s.ex||{});UI.lvl=def.opponent.aiLevel;UI.hints=!!def.hints;
  UI.camp=def;UI.campNext=true;NET.on=false;
  UI.firstGame=false;UI.intro=true;UI.adv=false;UI.coach=-1;UI.freeze=false;UI.tour=false;UI.tipSeen={};UI.info=false;UI.stats=false;UI.hadTurn=false;UI.myTurns=0;
  if(GX.open)GX.close();
  try{newGame('solo',s.n||2,mon)}finally{Object.assign(UI,sv)}
  UI.camp=def;try{render()}catch(e){}}
function campMetrics(g){const me=g.pl.find(p=>p.human)||g.pl[0],oth=g.pl.filter(p=>p!==me),won=g.winner==='P'+(me.i+1),st=me.stats||{};
  const city=st.city||0,cards=st.cards||0,boss=g.pl[g.bossSeat];
  return {won,score:me.vp,margin:me.vp-Math.max(0,...oth.map(p=>p.vp)),rounds:g.turn,hearts:Math.max(0,me.hp),energy:me.en,kos:oth.filter(p=>!p.alive).length,koWin:won&&oth.every(p=>!p.alive)?1:0,bossKo:boss&&boss!==me&&!boss.alive?1:0,city,cards,cityWin:won?city:0,cardsWin:won?cards:0}}
function campTest(t,m){const v=m[t.k],op=t.op||'>=',x=t.v;return op==='>='?v>=x:op==='<'?v<x:op==='<='?v<=x:op==='>'?v>x:op==='=='?v===x:!!v}
function campIsWon(g,def){const m=campMetrics(g);if(!m.won)return false;const gl=def.goal||{};
  if(gl.test&&!campTest(gl.test,m))return false;if(gl.type==='before-round'&&!(m.rounds<gl.value))return false;
  if(gl.type==='score')return m.score>=gl.value;return true}
/* the monsters a player can be in Story: the six classics, plus the ones the story unlocks (unlock ids 'mon-<index>') */
function campRoster(){const r=[0,1,2,3,4,5];try{GXC.unlocked().forEach(u=>{const m=/^mon-(\d)$/.exec(u.id||'');if(m&&!r.includes(+m[1]))r.push(+m[1])})}catch(e){}return r}
function campMon(){try{const v=localStorage.getItem('ccs-story-mon');return v===null?null:+v}catch(e){return null}}
function campInit(){if(typeof GXC==='undefined'||!window.CAMPAIGN)return;
  GXC.init({game:'crown',layout:{row:84,ban:58},headButtons:()=>{const b=document.createElement('button');b.type='button';b.className='gxc-ib';b.textContent='Tutorial';b.setAttribute('aria-label','Play the tutorial (Chapter 0)');b.addEventListener('click',()=>{GXC.close();tutStart()});return [b]},data:window.CAMPAIGN,portrait:(w,sz,c)=>window.CCMedia?CCMedia.portrait(c):null,endArt:{win:'media/end-win.webp',lose:'media/end-lose.webp'},startChapter:campStart,isWon:campIsWon,metrics:campMetrics,
    onExit:()=>{UI.camp=null;if(CAMPSAVE){UI.hints=CAMPSAVE.hints;CAMPSAVE=null}UI.info=true;UI.choice=null;UI.intro=false;render()},
    scores:g=>g.pl.map(p=>p.vp),seats:g=>g.pl.map(p=>({name:mname(p),me:!!p.human,ai:p.human?undefined:p.lvl}))})}
campInit();
/* "Play as" in the map header: cycles through the monsters the story has unlocked */
function campMonBtn(){const b=document.createElement('button');b.type='button';b.className='gxc-btn ghost cc-as';
  const show=()=>{const r=campRoster();let m=campMon();if(m===null||!r.includes(m))m=r.includes(UI.mon)?UI.mon:r[0];b.textContent='Play as '+MONS[m].n;b.setAttribute('aria-label','You play as '+MONS[m].n+'. Tap to change monster ('+r.length+' unlocked)');return m};
  show();b.addEventListener('click',()=>{const r=campRoster(),m=show(),n=r[(r.indexOf(m)+1)%r.length];try{localStorage.setItem('ccs-story-mon',n)}catch(e){}show()});return b}
/* rewards on the map: a badge on every chapter whose reward is still to win, and a Rewards block on its sheet */
const CAMP_ICON={relic:'⚡',portrait:'🖼',cardback:'🂠',table:'🎨',title:'🏷',act:'🚪',chapter:'📖'};
function campRewardIcon(u){return /^mon-/.test(u.id||'')?'👾':u.type==='relic'?({spark:'⚡',fans:'★',hide:'♥',claw:'🃏'}[u.id]||'⚡'):CAMP_ICON[u.type]||'🎁'}
function campRewardTag(u){return /^mon-/.test(u.id||'')?'monster':u.type==='relic'?'perk':u.type==='table'?'skin':u.type==='cardback'?'card back':u.type}
function campBig(c){return (c.unlock||[]).filter(u=>u.type==='relic'||u.type==='table'||u.type==='cardback'||/^mon-/.test(u.id||''))}
function campDecorate(){try{const ch=window.CAMPAIGN.chapters,P=GXC.progress();
  document.querySelectorAll('.gxc-node').forEach((n,i)=>{const c=ch[i];if(!c||n.querySelector('.cc-gift'))return;const big=campBig(c);if(!big.length)return;
    const won=P.ch[c.id]&&P.ch[c.id].beaten,g=document.createElement('i');g.className='cc-gift'+(won?' got':'');g.setAttribute('aria-hidden','true');g.dataset.i=campRewardIcon(big[0]);
    n.appendChild(g);n.setAttribute('aria-label',n.getAttribute('aria-label')+'. Reward: '+big.map(u=>u.text).join(', '))})}catch(e){}}
function campSheet(sh){try{if(sh.querySelector('.cc-rw'))return;const t=sh.getAttribute('aria-label'),c=window.CAMPAIGN.chapters.find(x=>x.title===t);if(!c)return;
  const P=GXC.progress(),won=P.ch[c.id]&&P.ch[c.id].beaten,box=document.createElement('div');box.className='cc-rw';
  const u=(c.unlock||[]).filter(x=>x.type!=='act');if(u.length){box.innerHTML='<b>'+(won?'Won':'Reward')+'</b>'+u.map(x=>'<span class="cc-rwi'+(won?' got':'')+'"><i>'+campRewardIcon(x)+'</i><em>'+esc(campRewardTag(x))+'</em>'+esc(x.text.replace(/^(Title|Perk|New monster):\s*/,''))+'</span>').join('')}
  const rel=campRelics();if(rel.length){const pk=document.createElement('small');pk.className='cc-perks';pk.textContent='Your perks this chapter: '+rel.map(r=>CAMP_RELIC[r]).filter(Boolean).join(' · ');box.appendChild(pk)}
  if(campRoster().length>6)box.appendChild(campMonBtn());
  if(!box.childNodes.length)return;const row=sh.querySelector('.gxc-row');sh.insertBefore(box,row)}catch(e){}}
if(typeof GXC!=='undefined'){const _o=GXC.open;GXC.open=function(){const r=_o.apply(this,arguments);campDecorate();return r};
  try{new MutationObserver(ms=>ms.forEach(m=>m.addedNodes.forEach(n=>{if(n.nodeType!==1)return;const sh=n.matches&&n.matches('.gxc-sheet[role=dialog]')?n:n.querySelector&&n.querySelector('.gxc-sheet[role=dialog]');if(sh)campSheet(sh)}))).observe(document.body,{childList:true,subtree:true})}catch(e){}}
document.addEventListener('click',e=>{const t=e.target.closest('[data-camp]');if(!t)return;e.preventDefault();if(typeof storyOpen==='function')storyOpen();else if(typeof GXC!=='undefined')GXC.open()});
/* chapter over: skip the stats card, hand the result to the story kit once the win has been seen */
{const _r=render;render=function(){const r=_r.apply(this,arguments);
  try{if(G&&G.winner&&UI.camp&&G.camp&&!G.campDone&&typeof GXC!=='undefined'&&GXC.active()){G.campDone=true;clearTimeout(UI.statsT);UI.stats=false;const g=G;setTimeout(()=>{if(G===g)try{GXC.finish(g)}catch(x){console.error(x)}},ANIM?1800:0)}}catch(e){}
  return r}}
