/* ===== Story mode: wires the shared story kit (GXC) to Crown City Smash. Presentation + setup only; the rules never change. ===== */
var CAMPSAVE=null;
function campOn(){return !!(UI.camp&&typeof GXC!=='undefined'&&GXC.active())}
function campLine(){try{const p=GXC.progress(),ch=window.CAMPAIGN.chapters,k=ch.findIndex(c=>!(p.ch[c.id]&&p.ch[c.id].beaten));return k<0?'All '+ch.length+' stops done':'Stop '+(k+1)+' of '+ch.length}catch(e){return ''}}
function campStartBtn(){if(typeof GXC==='undefined'||!window.CAMPAIGN)return '';return `<button class="btn camp" data-camp="open">Journey<small>${esc(campLine())}</small></button>`}
function campMe(){return G?G.pl.find(p=>p.human):null}
function campMyIdx(){const m=campMe();return m?m.i:0}
/* trophies of the bosses (unlocks of the kind relic). They were starting perks once; since 22 Dec nobody starts ahead (playbook 3.10) */
function campRelics(){try{return GXC.unlocked().filter(u=>u.type==='relic').map(u=>u.id)}catch(e){return []}}
/* called inside newGame, after the table is built and before the first turn */
function campSetup(){if(FG.seat())return;const d=UI.camp;if(!d||!G||G.mode!=='solo')return;const s=d.setup||{},rv=s.rival;
  let boss=G.pl.find(p=>p.m===rv&&!p.human);
  if(!boss){const ai=G.pl.filter(p=>!p.human);boss=ai[rnd(ai.length)];boss.m=rv;boss.edeck=shuffle(evoDeckOf(rv))}
  const me=G.pl.find(p=>p.human),ais=G.pl.filter(p=>!p.human);
  ais.forEach(p=>p.lvl=d.opponent.aiLevel);
  G.bossSeat=boss.i;G.camp=d.id;G.campR=1;const t=d.twist,al=G.pl;G.twist=t?{id:t.id,param:t.param,every:t.every||1}:null;
  G.skill=campSkill(d);G.skillNot=me?me.i:-1;/* how well the rivals play; my own seat is never touched, also not in the simulator */
  if(t){if(t.id==='all-energy')al.forEach(p=>p.en=t.param);else if(t.id==='boss-in-city')G.city=boss.i;
    else if(t.id==='glass')al.forEach(p=>p.hp=t.param);
    else if(t.id==='all-brainjack'&&G.xp!=='base')al.forEach(p=>p.mb+=t.param)}
  lg(-1,`Journey: ${d.title}. ${d.opponent.name} is the rival.${t?' '+t.text:''}`)}
/* 0 = loosely (easy), 1 = with care (normal), 2 = thinks ahead (hard); 1.4 = in 4 of 10 turns ahead, else with care. One number per level in campaign.json */
function campSkill(d){const k=d.opponent.skill,i=['easy','medium','hard'].indexOf(d.level||'medium'),v=Array.isArray(k)?k[i]:k==null?1:k;return Math.max(0,Math.round((v-(d.easy?.7:0))*100)/100)}
function campMood(p){if(G.skill==null||p.i===G.skillNot||p.human)return;const f=Math.floor(G.skill);p.lvl=['easy','normal','hard'][Math.min(2,f+(Math.random()<G.skill-f?1:0))]}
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
}
function campRegen(){const t=G.twist,b=cur();if(t&&t.id==='all-regen'&&b.alive&&b.hp<maxhp(b)){const n=Math.min(t.param||1,maxhp(b)-b.hp);b.hp+=n;fx(b.i,'+'+n+'♥ warm','heal')}}
{const _st=startTurn;startTurn=function(){try{if(G&&G.camp&&!G.winner){campMood(cur());const ex=G.xturn&&G.xturn.extra;if(G.turn!==G.campR){G.campR=G.turn;campRound()}if(!ex)campRegen()}}catch(e){console.error(e)}return _st.apply(this,arguments)}}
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
/* the acted story: figures and places in stage-city.js, words in journey-story.json */
let campTelling=null;   // the stop whose scene is on: who I am depends on its rival
window.CC_YOU=()=>{const a=campTelling||GXC.active(),ch=window.CAMPAIGN.chapters,P=GXC.progress(),c=a||ch.find(x=>!(P.ch[x.id]&&P.ch[x.id].beaten))||ch[ch.length-1];return campPlayAs(c.setup)};
GXStory.init(Object.assign({story:window.JSTORY,theme:'cc-stage'},CC_STAGE));
const campTold=GXStory.hooks({how:()=>{const m=campMetrics(G);return m.margin<=2||m.hearts<=2?'close':''}});
/* the album: one front page for every stop won */
function campPages(){const P=GXC.progress(),ch=window.CAMPAIGN.chapters,have=ch.filter(c=>P.ch[c.id]&&P.ch[c.id].beaten&&!P.ch[c.id].passed);
  GXJ.sheet('Front pages',`<h3>Front pages</h3><p class="gxj-line">${have.length?have.length+' of '+ch.length+'. Dot has got nearly all of them right.':'Win a stop, and Dot puts it on the front page.'}</p><div class="cc-pages">${have.map(c=>CC_STAGE.page(c.id)).join('')}</div>`,[],GXJ.shut)}
const campHooks={markName:'crown',extra:'monster',done:'Crown. Last stop. All change, please.',
  figure:c=>{const p=(window.CAMPAIGN.cast[c]||{}).portrait;return p?campFig(p.replace(/^camp-|\.webp$/g,'')):null},
  me:()=>{const ch=window.CAMPAIGN.chapters,P=GXC.progress(),c=ch.find(x=>!(P.ch[x.id]&&P.ch[x.id].beaten))||ch[ch.length-1];return campFigOf(campPlayAs(c.setup))},
  mark:on=>`<path d="M3 17.5 1.5 5l6 4.6L12 1.5l4.5 8.1 6-4.6L21 17.5z" fill="${on?'#f2b01e':'#ddd2bb'}" stroke="${on?'#9a6500':'#a99c80'}" stroke-width="1.4" stroke-linejoin="round"/>`,
  levelSetup:(d,l)=>{d.level=l;d.opponent.aiLevel=['easy','normal','hard'][Math.min(2,Math.round(campSkill(d)))]},
  whoLine:d=>{const k=campSkill(d),n=d.setup.n-2;return (k<.5?'Plays loosely':k<1.2?'Plays with care':'Thinks ahead')+(n>0?', with '+['','one','two','three'][n]+' more monster'+(n>1?'s':''):'')+'.'},
  showReward:u=>u.type==='relic'||u.type==='table'||u.type==='cardback'||/^mon-/.test(u.id||''),
  beforeStop:d=>{campTelling=d;return Promise.resolve(campTold.beforeStop(d)).then(()=>window.CCMedia?CCMedia.stopClips(d):null)},
  afterStop:(d,r)=>{campTelling=d;return r.won&&!r.first?null:campTold.afterStop(d,r)},
  built:(d,r)=>CC_STAGE.page(d.id,1),
  cardButtons:c=>{const st=GXC.progress().ch[c.id];if(!(st&&st.beaten&&!st.passed))return [];const b=document.createElement('button');b.type='button';b.className='gxj-sec';b.textContent='See the scene again';
    b.addEventListener('click',()=>{campTelling=c;GXStory.play(c.id,'before',()=>GXStory.play(c.id,'won',()=>GXJ.card(c)))});return [b]},
  buttons:()=>{const pc=innerWidth>=900,mk=(t,f,pic)=>{const b=document.createElement('button');b.type='button';if(pc||!pic)b.textContent=t;else{b.innerHTML=pic;b.className='cc-ib';b.setAttribute('aria-label',t)}b.addEventListener('click',f);return b};
    const news='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 4h16v16H4z" fill="#fff" stroke="#1f1730" stroke-width="1.800"/><path d="M7 7.500h10" stroke="#1f1730" stroke-width="2.600"/><path d="M7 11h4.500v5.500H7z" fill="#ffc93c"/><path d="M13.500 11.500H17M13.500 14H17M13.500 16.500H17" stroke="#1f1730" stroke-width="1.500"/></svg>';
    return (pc?[mk('Learn to play',()=>{GXC.close();tutStart()})]:[]).concat(mk('Front pages',campPages,news),mk('My monster',campChoose,`<img src="${campHooks.me().src}" alt="">`))}};   // the phone's title has its own lesson button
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
