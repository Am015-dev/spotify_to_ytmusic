// ---------- The Journey in the browser: map, stage card, coach strip, locked features, camp (perks), trophy room. Rules and data: journey.js ----------
const JR={on:false,st:null,reg:0,sel:null,save:null,res:null,hints:0,camp:false};
const JR_MAXREG=8;   // regions the map offers (all 8 are data-complete and simulated)
jInstallLevels(LVL);
const jStore=()=>{try{return window.localStorage}catch(e){return {getItem(){return null},setItem(){}}}};
function jS(){if(!JR.save)JR.save=jLoad(jStore());return JR.save}
function jPut(){jSave(jStore(),jS())}
const jEnv={newGame,setSeed,get G(){return G},finish,scoreOf,owner,refillMarket};
// which feature the decision in front of the player belongs to
function jCat(){if(!G)return null;if(G.q){const k=G.q.kind;return k==='claim'?'walk':k==='djinn'?'djinns':k==='item'?'crafters':jStepCat()}return G.phase==='bid'?'bid':jStepCat()}
function jStepCat(){return {move:'walk',tribe:'tribe',tile:'tile',sell:'sell'}[G.step]||'walk'}
function jLocked(k){return JR.on&&JR.st&&jUnlockAt(k)>JR.st.id}
// a locked decision is taken by your caravan-mistress (the computer) so you only meet what this stage teaches
function jAutoNow(){if(!JR.on||!G||G.over||!G.jst)return false;const s=sideToAct();if(s<0||!P(s).human)return false;return jLocked(jCat())}
function jClasses(){const b=document.body;if(!b)return;b.classList.toggle('jr',JR.on);for(const f of J_FEAT)b.classList.toggle('jl-'+f[0],JR.on&&jLocked(f[0]));
  if(JR.on){const r=J_REGIONS[JR.st.region];b.style.setProperty('--jbg',r.pal[0]);b.style.setProperty('--jink',r.pal[1]);b.style.setProperty('--jacc',r.pal[2])}}
function jOnRefresh(){if(!JR.on||!G||!G.jst)return;jTick(jEnv,JR.st);jClasses();jCoach()}
function jCoach(){let el=document.getElementById('jcoach');const line=document.getElementById('line');if(!line)return;if(!el){el=document.createElement('div');el.id='jcoach';el.setAttribute('aria-live','polite');line.parentNode.insertBefore(el,line)}
  const st=JR.st,nf=jNewFeature(st.id),auto=jAutoNow();
  // one slim chip (the prompt line below already says what to tap); tap it to read the goal and what is new
  if(!el.dataset.w){el.dataset.w=1;el.setAttribute('role','button');el.tabIndex=0;el.addEventListener('click',()=>{el.classList.toggle('open');el.setAttribute('aria-expanded',el.classList.contains('open'))})}
  el.innerHTML=`<b>Stage ${st.n}${st.boss?' · Boss':''}</b><span class="jg">${esc(jGoalText(st))}</span>${auto?'<span class="ja">Hadiya bids for you</span>':''}${nf?'<em>New: '+esc(nf.t)+'</em>':''}<i class="jm" aria-hidden="true">▾</i>`}
function jNext(){if(G.q)return 'Answer the question.';if(G.phase==='bid')return 'Tap a glowing spot to bid for turn order.';
  return {move:G.move?'Tap a glowing tile to drop the next person.':'Tap a glowing tile to pick up its people.',tribe:'Choose what your tribe does.',tile:'Use the tile you stopped on.',sell:'Sell goods or end your turn.'}[G.step]||'Your move.'}
// ---------- start a stage ----------
function jPlay(id){const st=J_STAGES[id-1];if(!st||!jUnlocked(jS(),id))return;JR.on=true;JR.st=st;JR.res=null;JR.hints=jHints(jS());
  UI.fx.length=0;UI.fxSeen=0;resetScene();UI.modal=null;UI.overFor=null;UI.setup.np=st.np;
  jSetup(jEnv,st,{human:true,plv:'j7',perks:jS().equip.slice()});jClasses();if(typeof GXSE!=='undefined'){UI.modal='jstart';refresh();jStartCard();return}UI.modal='goal';refresh()}   // 'Story so far' first: where the starting points come from
// the start card of a stage (shown by goalHtml): why the scores do not start at 0, how points are made, when it ends
function jStoryHtml(){const st=JR.st,me=G.pl[0],riv=G.pl.slice(1),gift=(st.tw.gift||0)-(st.tw.cut||0),rn=riv.map(p=>esc(p.nm)+' '+p.coins).join(', ');
  const why=gift>0?`Hadiya lends you ${gift} coins for this trip: you start with ${me.coins}, against ${rn}.`:`You start with ${me.coins} coins, against ${rn}.`;
  return `<div class="mbox goal jstory"><h2>Story so far</h2><p class="lede">${why} Every coin still in your purse at the end is 1 point, so the stars start there.</p><ul class="goal-l"><li><b>Coins</b> 1 point each</li><li><b>Land</b> claimed tiles score their number, palm +3, palace +5</li><li><b>People, goods, djinns</b> Advisors, Sages, goods sets and djinns add more</li></ul><p class="lede">The game ends after the round in which someone places their last camel.${jLocked('bid')?' This stage, Hadiya bids for turn order for you.':''}</p><div class="acts big"><button class="btn go big" data-ui="goalgo">Start stage ${st.n}</button></div></div>`}
function jExit(){JR.on=false;JR.st=null;jClasses();const c=document.getElementById('jcoach');if(c)c.remove()}
function jFinish(){if(JR.res||!G||!G.over||!JR.st)return JR.res;const m=jMetrics(jEnv,JR.st);const stars=jStars(JR.st,m);JR.res=Object.assign(jRecord(jS(),JR.st,stars),{m});jPut();return JR.res}
// ---------- screens ----------
const jStarsHtml=(n,cls)=>`<span class="jstars ${cls||''}" aria-label="${n} of 3 stars">${[1,2,3].map(k=>`<img src="media/ui-star-${k<=n?'on':'off'}.webp" alt="">`).join('')}</span>`;
function jRegVars(r){const R=J_REGIONS[r];return `--jbg:${R.pal[0]};--jink:${R.pal[1]};--jacc:${R.pal[2]};--jpic:url(media/${R.bg})`}
function jMapHtml(){const s=jS(),r=JR.reg,R=J_REGIONS[r];const st0=r*J_PER;const open=r===0||jRegionDone(s,r-1);
  if(JR.sel==null||J_STAGES[JR.sel-1].region!==r){let f=st0+1;for(let i=st0+1;i<=st0+J_PER;i++)if(jUnlocked(s,i))f=i;JR.sel=f}
  const sel=J_STAGES[JR.sel-1];
  const nodes=J_STAGES.slice(st0,st0+J_PER).map(st=>{const ok=open&&jUnlocked(s,st.id),n=s.stars[st.id]||0;
    return `<button type="button" class="jnode${st.boss?' boss':''}${JR.sel===st.id?' on':''}${n?' done':''}" data-j="sel" data-id="${st.id}" ${ok?'':'disabled'} aria-label="Stage ${st.n}${st.boss?' boss':''}${ok?'':', locked'}" title="${ok?'':'Clear the stage before it first'}"><b>${st.boss?'Boss':st.n}</b>${n?jStarsHtml(n,'sm'):''}</button>`}).join('');
  const nf=jNewFeature(sel.id),tw=jTwistText(sel),ok=open&&jUnlocked(s,sel.id);
  return `<div class="mbox jmap" style="${jRegVars(r)}"><div class="jhead"><button type="button" class="btn sm" data-j="prev" ${r?'':'disabled'} aria-label="Previous region">‹</button><div><h2>${esc(R.n)}</h2><p>Region ${r+1} of ${JR_MAXREG}</p></div><button type="button" class="btn sm" data-j="next" ${r<JR_MAXREG-1?'':'disabled'} aria-label="Next region">›</button></div>
   <div class="jbank"><span><img src="media/ui-star-on.webp" alt=""> ${jTotalStars(s)}</span><span><img src="media/icon-coin.webp" alt="" > ${s.coins} coins</span><button type="button" class="btn sm" data-j="camp">Camp</button><button type="button" class="btn sm" data-j="tro">Trophies</button></div>
   ${open?'':`<p class="jlock">Beat the boss of ${esc(J_REGIONS[r-1].n)} to open this region.</p>`}
   <div class="jgrid">${nodes}</div>
   <div class="jcard"><h3>Stage ${sel.n}${sel.boss?' · Boss':''} <small>vs ${esc(Array.from({length:sel.np-1},(_,i)=>jRival(sel,i)).join(', '))} · strength ${sel.ai}/10</small></h3><p class="jgoal">${esc(jGoalText(sel))}</p>
    ${nf?`<p class="jnew">New: ${esc(nf.t)}</p>`:''}${tw.length?`<ul class="jtw">${tw.map(t=>`<li>${esc(t)}</li>`).join('')}</ul>`:''}
    <p class="jstar-rule">1 star: reach the goal. 2 stars: also win by ${sel.m2}+. 3 stars: win by ${sel.m3}+.</p>
    <div class="acts"><button type="button" class="btn go big" data-j="play" data-id="${sel.id}" ${ok?'':'disabled'}>Play stage ${sel.n}</button><button type="button" class="btn" data-j="home">Back</button></div></div></div>`}
function jCampHtml(){const s=jS(),slots=jSlots(s);let h='';for(let t=1;t<=5;t++){const open=jTierOpen(s,t);h+=`<h3>Tier ${t} <small>${J_TIER_COST[t]} coins${open?'':' · opens after '+(t-1)+' region chest'+(t>2?'s':'')}</small></h3><div class="jperks">`;
  for(const pk of J_PERKS.filter(p=>p.tier===t)){const own=s.owned.includes(pk.id),eq=s.equip.includes(pk.id);
    h+=`<div class="jperk${eq?' on':''}"><b>${esc(pk.n)}</b><span>${esc(jPerkText(pk))}</span>${own?`<button type="button" class="btn sm" data-j="equip" data-id="${pk.id}" ${!eq&&s.equip.length>=slots?'disabled':''}>${eq?'Unequip':'Equip'}</button>`:`<button type="button" class="btn sm" data-j="buy" data-id="${pk.id}" ${open&&s.coins>=pk.cost?'':'disabled'}>Buy ${pk.cost}</button>`}</div>`}h+='</div>'}
  return `<div class="mbox jcamp"><h2>Camp</h2><p class="lede">${s.coins} coins · ${s.equip.length} of ${slots} slots used. Beat bosses for more.</p>${h}<div class="acts"><button type="button" class="btn go" data-j="map">Back to the map</button></div></div>`}
function jTroHtml(){const s=jS(),tr=jTrophies(s);
  return `<div class="mbox jtro"><h2>Trophy room</h2>${tr.length?`<ul class="jtrl">${tr.map(t=>`<li><img src="media/ui-trophy.webp" alt=""> ${esc(t)}</li>`).join('')}</ul>`:'<p class="lede">Beat a region boss to win your first trophy.</p>'}
   <h3>Board frames</h3><div class="jskins">${J_SKINS.map((k,i)=>{const own=i===0||s.chests.includes(i-1);return `<button type="button" class="btn sm${s.skin===k[0]?' on':''}" data-j="skin" data-id="${k[0]}" ${own?'':'disabled'} title="${own?'':'Open the chest of region '+i}">${esc(k[1])}</button>`}).join('')}</div>
   <p class="lede">${s.plays} stages played, ${s.wins} won, ${jTotalStars(s)} of ${J_STAGES.length*3} stars.</p><div class="acts"><button type="button" class="btn go" data-j="map">Back to the map</button></div></div>`}
function jOverHtml(){const r=jFinish()||{stars:0,coins:0,m:{won:false}},st=JR.st,nx=J_STAGES[st.id];const won=r.stars>0;
  return `<div class="mbox over jover" style="${jRegVars(st.region)}"><h2>${won?'Stage cleared!':r.m.won?'You won, but missed the goal':'Not this time'}</h2>${jStarsHtml(r.stars,'big')}<p class="jgoal">${esc(jGoalText(st))}</p>
   <p class="lede">+${r.coins} coins${r.chest?` · Region chest: +${r.chest.coins} coins and the ${esc(r.chest.skin[1])} board frame`:''}</p>${scoreTable()}
   <div class="acts">${won&&nx?`<button type="button" class="btn go" data-j="play" data-id="${nx.id}">Next stage</button>`:''}<button type="button" class="btn${won?'':' go'}" data-j="play" data-id="${st.id}">Retry</button><button type="button" class="btn" data-j="map">Map</button></div></div>`}

// ---------- stage start / stage end: the shared card (shell/gx-stage-end.js) ----------
const jStarDefs=st=>{const g=jGoalText(st).replace(/\.$/,'');return [{text:'Goal: '+g,want:g,how:'Reach the goal: '+g},{text:'Win by '+st.m2+'+',how:'Reach the goal and win by '+st.m2+'+ points'},{text:'Win by '+st.m3+'+',how:'Reach the goal and win by '+st.m3+'+ points'}]};
function jStrip(st,nextId){const s=jS(),r=st.region,ids=J_STAGES.slice(r*J_PER,(r+1)*J_PER);
  return {label:J_REGIONS[r].n+' · stage '+st.n+' of '+J_PER,i:st.n-1,nodes:ids.map(x=>({label:x.boss?'B':x.n,stars:s.stars[x.id]||0,state:x.id===st.id?'cur':x.id===nextId?'next':jUnlocked(s,x.id)?(s.stars[x.id]?'done':'open'):'lock'}))}}
const jTheme=st=>{const R=J_REGIONS[st.region];return {art:'media/'+R.bg,theme:{acc:R.pal[2]}}};
function jStartCard(){const st=JR.st,me=G.pl[0],riv=G.pl.slice(1),nf=jNewFeature(st.id),gift=(st.tw.gift||0)-(st.tw.cut||0);
  const notes=[(gift>0?'Hadiya lends you '+gift+' coins: ':'')+'you start with '+me.coins+' coins, against '+riv.map(p=>p.nm+' '+p.coins).join(', ')+'. Each coin left at the end is 1 point.'].concat(jTwistText(st).filter(t=>!/^You start (with \d+ extra|\d+ coins short)/.test(t)));
  if(nf)notes.push('New: '+nf.t);if(jLocked('bid'))notes.push('Hadiya bids for turn order for you.');
  GXSE.start(Object.assign(jTheme(st),{kicker:J_REGIONS[st.region].n,title:'Stage '+st.n+(st.boss?' · Boss':''),goal:jGoalText(st),notes,stars:GXSE.rows(jStarDefs(st)),progress:jStrip(st,null),
    playLabel:'Start stage '+st.n,onPlay:()=>{UI.modal=null;render();schedule()},onBack:()=>{jExit();UI.modal='journey';render()}}))}
function jLossHint(st,m){if(m.won)return 'You won but missed the goal: '+jGoalText(st)+' Stage '+(st.n+1>J_PER?'1 of the next region':st.n+1)+' opens when you reach it.';const s=jS();const cheap=J_PERKS.filter(p=>jTierOpen(s,p.tier)&&!s.owned.includes(p.id)).reduce((a,p)=>Math.min(a,p.cost),1e9);
  if(s.coins>=cheap)return 'You have '+s.coins+' coins: buy a perk at the Camp (Journey map, Camp).';
  if(m.margin>-10)return 'So close. Keep more coins: every coin left at the end is 1 point.';return 'End your moves on tiles you can claim: palms and palaces score extra at the end.'}
function jEndCard(){const r=jFinish();if(!r||JR.card===r)return '';JR.card=r;const st=JR.st,m=r.m,met=r.stars>0;
  const nx=GXSE.next(J_STAGES.map(x=>x.id),st.id-1,id=>id<=JR_MAXREG*J_PER&&jUnlocked(jS(),id),()=>'reach this stage\'s goal first.');
  const ex=[r.stars>r.prev?'+'+(r.stars-r.prev)+' new star'+(r.stars-r.prev>1?'s':''):'',r.chest?'Region chest: +'+r.chest.coins+' coins and the '+r.chest.skin[1]+' board frame':''].filter(Boolean).join(' · ');
  setTimeout(()=>GXSE.result(Object.assign(jTheme(st),{won:met,kicker:'Stage '+st.n+(st.boss?' · Boss':'')+' · '+J_REGIONS[st.region].n,stars:GXSE.rows(jStarDefs(st),[met,met&&m.margin>=st.m2,met&&m.margin>=st.m3]),
    title:met?null:m.won?'Won, but missed the goal':null,score:'Your score '+m.score+' · '+(m.margin>=0?'ahead by '+m.margin:'behind by '+(-m.margin)),reward:[{n:r.coins,label:'coins'}],extra:ex,
    progress:jStrip(st,met&&!nx.last&&!nx.locked?nx.id:null),next:nx,nextLabel:nx.id&&J_STAGES[nx.id-1].boss?'Face the boss':nx.id&&J_STAGES[nx.id-1].region!==st.region?'Next region':'Next stage',
    lastText:'The Empty Throne is yours: the whole journey is complete.',hint:met?'':jLossHint(st,m),sfx:()=>{try{sfx('coins')}catch(e){}},
    onNext:()=>{UI.modal=null;jPlay(nx.id)},onReplay:()=>{UI.modal=null;jPlay(st.id)},onRetry:()=>{UI.modal=null;jPlay(st.id)},onMap:()=>{jExit();UI.modal='journey';JR.reg=st.region;JR.sel=null;render()}})),0);
  return ''}
function jHomeHtml(){const s=jS();const nx=J_STAGES.find(x=>!s.stars[x.id])||J_STAGES[J_STAGES.length-1];
  return `<div class="acts big jhome">${lsFirst()?`<button type="button" class="btn go big" data-ui="learn1">▶ Learn to play: ${LESSONS.length} short lessons</button>`:''}<button type="button" class="btn${lsFirst()?'':' go big'}" data-j="play" data-id="${nx.id}">▶ ${jTotalStars(s)?'Continue the journey':'Start the journey'}</button><button type="button" class="btn" data-j="map">Journey map</button><button type="button" class="btn" data-j="classic">Full game: all rules</button>${lsFirst()?'':'<button type="button" class="btn" data-ui="learn1">Learn to play</button>'}</div>`}
function jSkin(){document.documentElement.dataset.jsk=jS().skin}
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-j]');if(!b||b.disabled)return;const a=b.dataset.j,id=+b.dataset.id||0,s=jS();e.preventDefault();
  if(a==='map'){if(JR.on&&G&&!G.over){/* leave a stage mid-game: it counts as nothing */}jExit();UI.modal='journey';JR.reg=JR.reg||0;render();return}
  if(a==='sel'){JR.sel=id;render();return}if(a==='prev'){JR.reg=Math.max(0,JR.reg-1);JR.sel=null;render();return}if(a==='next'){JR.reg=Math.min(JR_MAXREG-1,JR.reg+1);JR.sel=null;render();return}
  if(a==='play'){jPlay(id);return}if(a==='home'){jExit();UI.classic=false;UI.modal='start';render();return}if(a==='classic'){jExit();UI.classic=true;UI.modal='start';render();return}
  if(a==='camp'){UI.modal='jcamp';render();return}if(a==='tro'){UI.modal='jtro';render();return}
  if(a==='buy'){if(jBuy(s,b.dataset.id))jPut();render();return}if(a==='equip'){if(jEquip(s,b.dataset.id))jPut();render();return}
  if(a==='skin'){s.skin=b.dataset.id;jPut();jSkin();render();return}});
// hint charges: "What should I do?" costs one charge in a stage (perks add charges)
document.addEventListener('click',e=>{if(!JR.on||!(e.target.closest&&e.target.closest('#whatbtn')))return;if(JR.hints<=0){e.stopImmediatePropagation();e.preventDefault();return}JR.hints--;const w=document.getElementById('whatbtn');if(w)w.dataset.left=JR.hints},true);
document.addEventListener('DOMContentLoaded',jSkin);
