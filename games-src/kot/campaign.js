/* ===== Story mode: wires the shared story kit (GXC) to Crown City Smash. Presentation + setup only; the rules never change. ===== */
var CAMPSAVE=null;
function campOn(){return !!(UI.camp&&typeof GXC!=='undefined'&&GXC.active())}
function campLine(){try{const p=GXC.progress(),ch=window.CAMPAIGN.chapters,k=ch.findIndex(c=>!(p.ch[c.id]&&p.ch[c.id].beaten));return k<0?'All '+ch.length+' stops done':'Stop '+(k+1)+' of '+ch.length}catch(e){return ''}}
function campStartBtn(){if(typeof GXC==='undefined'||!window.CAMPAIGN)return '';return `<button class="btn camp" data-camp="open">Journey<small>${esc(campLine())}</small></button>`}
function campMe(){return G?G.pl.find(p=>p.human):null}
function campMyIdx(){const m=campMe();return m?m.i:0}
/* starting perks (relic unlocks) the player owns; the simulator passes the chapter index instead of a save */
function campRelics(){try{const ch=window.CAMPAIGN.chapters;if(typeof CAMPSIM==='number')return ch.slice(0,CAMPSIM).flatMap(c=>(c.unlock||[]).filter(u=>u.type==='relic').map(u=>u.id));
  return GXC.unlocked().filter(u=>u.type==='relic').map(u=>u.id)}catch(e){return []}}
const CAMP_RELIC={spark:'Portal Spark: +2 energy',fans:'Fan Club: +1 star',hide:'Iron Hide: +2 hearts',claw:'Crown Claw: a free power card'};
function campTake(p,id){/* move a Keep card from the deck (or a random Keep card when id is '*') to p */
  const k=G.deck.findIndex(c=>id==='*'?(CARDS[base(c)]&&CARDS[base(c)].t==='K'&&CARDS[base(c)].c<=5):base(c)===id);if(k>=0){p.cards.push(G.deck.splice(k,1)[0]);return true}return false}
/* called inside newGame, after the table is built and before the first turn */
function campSetup(){if(FG.seat())return;const d=UI.camp;if(!d||!G||G.mode!=='solo')return;const s=d.setup||{},rv=s.rival;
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
  lg(-1,`Journey: ${d.title}. ${d.opponent.name} is the rival.${t?' '+t.text:''}${rel.length?' Your perks: '+rel.map(r=>CAMP_RELIC[r]).filter(Boolean).join(', ')+'.':''}`)}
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
  const xp=s.xp||'base',mon=campPlayAs(s);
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
/* who I am at a stop: my choice, unless that monster is the rival there */
function campPlayAs(s){const pool=MONS.map((m,k)=>k).filter(k=>k<6||k<9&&(s.xp||'base')!=='base'),own=campRoster();
  let mon=campMon();if(mon===null||mon===s.rival)mon=UI.mon;if((!pool.includes(mon)&&!own.includes(mon))||mon===s.rival)mon=pool.find(k=>k!==s.rival);return mon}
function campMon(){try{const v=localStorage.getItem('ccs-story-mon');return v===null?null:+v}catch(e){return null}}
/* the journey map (shell/gx-journey.js): place.js draws the city, these hooks supply figures and words */
const CAMP_AR={boltbox:386/404,bramblebat:410/280,clampede:388/404,cortexa:382/409,dot:296/409,glacyx:408/387,magmaw:412/247,shroomhulk:410/387,squidrik:389/407,voltusk:409/410};
function campFig(name){return {src:'cut-'+name+'.webp',ar:CAMP_AR[name]||1}}
function campFigOf(m){return campFig(MONS[m].n.toLowerCase().split(' ').pop())}
function campHead(d){/* every head start, said before the stop */
  const s=d.setup,t=d.twist||{},rel=campRelics(),has=k=>rel.includes(k)?1:0,me=[],hp=(t.id==='glass'?t.param:s.youHp||10)+2*has('hide'),vp=(s.youVp||0)+has('fans'),en=(s.youEn||0)+2*has('spark');
  if(vp)me.push(vp+(vp===1?' star':' stars'));if(en)me.push(en+' energy');if(hp!==10)me.push(hp+' hearts');if(has('claw'))me.push('a power card');
  const and=a=>a.length<2?a.join(''):a.slice(0,-1).join(', ')+' and '+a[a.length-1],rh=s.rivalsHp||s.rivalHp;
  return [me.length?'You start with '+and(me)+'.':'',rh&&rh!==10?(s.n>2?'Rivals start with ':'The rival starts with ')+rh+' hearts.':''].filter(Boolean).join(' ')}
const campHooks={markName:'crown',extra:'monster',done:'Crown City is safe.',
  figure:c=>{const p=(window.CAMPAIGN.cast[c]||{}).portrait;return p?campFig(p.replace(/^camp-|\.webp$/g,'')):null},
  me:()=>{const ch=window.CAMPAIGN.chapters,P=GXC.progress(),c=ch.find(x=>!(P.ch[x.id]&&P.ch[x.id].beaten))||ch[ch.length-1];return campFigOf(campPlayAs(c.setup))},
  mark:on=>`<path d="M3 17.5 1.5 5l6 4.6L12 1.5l4.5 8.1 6-4.6L21 17.5z" fill="${on?'#f2b01e':'#ddd2bb'}" stroke="${on?'#9a6500':'#a99c80'}" stroke-width="1.4" stroke-linejoin="round"/>`,
  startLine:campHead,
  /* the kit moves the rivals one level; two measured changes (CAMPAIGN-DESIGN.md): Easy has gentle rivals to the end, and on Hard region 1, which teaches,
     keeps its rivals. Hard drops every head start */
  levelSetup:(d,l)=>{if(l==='easy'||(l==='hard'&&d.act===1))d.opponent.aiLevel='easy';if(l==='hard')['youVp','youEn','rivalHp','rivalsHp'].forEach(k=>delete d.setup[k])},
  showReward:u=>u.type==='relic'||u.type==='table'||u.type==='cardback'||/^mon-/.test(u.id||''),
  beforeStop:d=>window.CCMedia?CCMedia.stopClips(d):null,
  buttons:()=>{const mk=(t,f)=>{const b=document.createElement('button');b.type='button';b.textContent=t;b.addEventListener('click',f);return b};
    return (innerWidth>=900?[mk('Learn to play',()=>{GXC.close();tutStart()})]:[]).concat(mk('My monster',campChoose))}};   // the phone's title has its own lesson button
function campChoose(){const r=campRoster(),P=GXC.progress(),ch=window.CAMPAIGN.chapters,next=ch.find(x=>!(P.ch[x.id]&&P.ch[x.id].beaten))||ch[ch.length-1],now=campPlayAs(next.setup);
  GXJ.sheet('My monster','<h3>My monster</h3><p class="gxj-line">Who walks the road? You cannot be the rival of a stop, another monster steps in there.</p><div class="cc-pick">'+r.map(m=>`<button type="button" data-ccm="${m}" aria-pressed="${m===now}"><img src="${campFigOf(m).src}" alt=""><b>${esc(MONS[m].n)}</b></button>`).join('')+'</div>',[],GXJ.shut);
  document.querySelectorAll('[data-ccm]').forEach(b=>b.addEventListener('click',()=>{try{localStorage.setItem('ccs-story-mon',b.dataset.ccm)}catch(e){}GXC.open()}))}
function campInit(){if(typeof GXC==='undefined'||!window.CAMPAIGN)return;
  GXC.init({game:'crown',data:window.CAMPAIGN,portrait:(w,sz,c)=>window.CCMedia?CCMedia.portrait(c):null,journey:Object.assign({},window.CC_PLACE,campHooks),startChapter:campStart,isWon:campIsWon,metrics:campMetrics,
    onExit:()=>{UI.camp=null;if(CAMPSAVE){UI.hints=CAMPSAVE.hints;CAMPSAVE=null}UI.info=true;UI.choice=null;UI.intro=false;render()},
    scores:g=>g.pl.map(p=>p.vp),seats:g=>g.pl.map(p=>({name:mname(p),me:!!p.human,ai:p.human?undefined:p.lvl}))})}
campInit();
document.addEventListener('click',e=>{const t=e.target.closest('[data-camp]');if(!t)return;e.preventDefault();if(typeof storyOpen==='function')storyOpen();else if(typeof GXC!=='undefined')GXC.open()});
/* chapter over: skip the stats card, hand the result to the story kit once the win has been seen */
{const _r=render;render=function(){const r=_r.apply(this,arguments);
  try{if(G&&G.winner&&UI.camp&&G.camp&&!G.campDone&&typeof GXC!=='undefined'&&GXC.active()){G.campDone=true;clearTimeout(UI.statsT);UI.stats=false;const g=G;setTimeout(()=>{if(G===g)try{GXC.finish(g)}catch(x){console.error(x)}},ANIM?1800:0)}}catch(e){}
  return r}}
