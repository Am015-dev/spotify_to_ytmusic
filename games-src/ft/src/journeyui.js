// ---------- The Journey in the browser: the shared map (shell/gx-journey.js) and stage (shell/gx-story.js) on top of our own save (soq_journey1). Rules: journey.js, words: stops.js and journey-story.json, pictures: cast.js and place.js ----------
const JR={on:false,st:null,easy:false,save:null,res:null,def:null,ov:null};
jInstallLevels(LVL);
const jStore=()=>{try{return window.localStorage}catch(e){return {getItem(){return null},setItem(){}}}};
function jS(){if(!JR.save)JR.save=jLoad(jStore());return JR.save}
function jPut(){jSave(jStore(),jS())}
const jEnv={newGame,setSeed,get G(){return G},finish,scoreOf,owner,refillMarket};
function jOnRefresh(){if(JR.on&&G&&G.jst)jTick(jEnv,JR.st)}
const jLetters=()=>J_STOP_IDS.filter((_,i)=>jStopDone(jS(),i)).length;
// ---------- the stops as the shared map wants them. Ids 's1'..'s112' are the stage ids of the save ----------
const J_FOE=st=>window.JSTORY.stops['s'+st.id].foe,jLow=s=>s[0].toLowerCase()+s.slice(1).replace(/\.$/,'');
const J_CH=J_STOPS.map(([id,act,title,line,nw,after],i)=>{const st=J_STAGES[id-1],foe=J_FOE(st),un=[{type:'letter',text:i===23?'The last letter':'A letter for the line'}];
  if(st.boss)un.push({type:'chest',text:`${60+40*st.region} coins and the ${J_SKINS[st.region+1][1]} board frame`});
  return {id:'s'+id,act,title,boss:i%6===5,opponent:{cast:foe,name:window.JSTORY.cast[foe],aiLevel:'normal'},goal:{text:jGoalText(st)},stars:[{text:jGoalText(st)},{text:`win by ${st.m2} or more`},{text:`by ${st.m3} or more`}],stop:{line,new:nw,after},setup:{n:st.np},unlock:un}});
const jIdx=c=>J_CH.findIndex(x=>x.id===c.id),jSt=c=>J_STAGES[+c.id.slice(1)-1];
function jRec(id){const s=jS(),n=+id.slice(1),i=J_STOP_IDS.indexOf(n);return {beaten:jStopDone(s,i),stars:s.stars[n]||0,losses:s.losses[n]||0,lv:s.lv[n],tries:0,get passed(){return !!s.passed[n]},set passed(v){if(v&&!s.stars[n])jPass(s,n)}}}
const jProg={ch:new Proxy({},{get:(_,id)=>typeof id==='string'&&/^s\d+$/.test(id)?jRec(id):undefined}),get level(){return jS().level},set level(v){jS().level=v}};
const jApi={
  screen(){if(!JR.ov){JR.ov=document.createElement('div');document.body.appendChild(JR.ov);JR.ov.addEventListener('keydown',e=>{if(e.key==='Escape'){const x=JR.ov.querySelector('[data-gxc-esc]');if(x){e.stopPropagation();x.click()}}})}
    JR.ov.className='gxc gxj-on';JR.ov.hidden=false;JR.ov.innerHTML='<div class="gxc-screen"></div>';return JR.ov.firstChild},
  close:jShut,exit(){jShut();UI.modal='start';render()},opts:()=>jOpts,data:()=>({title:J_TITLE,acts:J_ACTS.map((title,i)=>({act:i+1,title}))}),progress:()=>jProg,save:jPut,chapters:()=>J_CH,rec:jRec,byId:id=>J_CH.find(c=>c.id===id),
  isOpen:c=>jUnlocked(jS(),+c.id.slice(1)),resolve:(c,easy)=>Object.assign(JSON.parse(JSON.stringify(c)),{easy:!!easy}),start:d=>jPlay(+d.id.slice(1),d)};
function jShut(){if(JR.ov){JR.ov.hidden=true;JR.ov.innerHTML=''}}
// ---------- the stage: people, things, backdrops ----------
const J_COL={you:'#a8492c',bulbul:'#8a5a2c',farid:'#3d4f86',hadiya:'#33406f',layla:'#1f6f6a',tahir:'#5b3478',sabah:'#a23463',yusra:'#4a4a78',qays:'#2f7350',kamil:'#7a4a2a',nimr:'#4a5d80',zubaida:'#94590f',marwan:'#33457f',qadira:'#6c2447'};
GXStory.init({story:window.JSTORY,colours:J_COL,theme:'soq-stage',backdrops:id=>QC.back(id),things:id=>QC.thing(id),
  figures:id=>{const pen=x=>`<g stroke="#3b2314" stroke-width="3" stroke-linejoin="round" stroke-linecap="round">${x}</g>`,M=['oh','sad','cross','sly','flat'];
    if(id==='bulbul')return {box:[222,212],size:1.02,moods:M,svg:m=>pen(QC.person(id,m)),hand:[206,80]};if(id==='throne')return {box:[150,212],size:1.12,glides:true,svg:()=>pen(QC.person(id))};
    return {box:[130,234],size:id==='farid'?.86:id==='marwan'||id==='tahir'?1.08:1,moods:M,svg:m=>pen(`<g transform="translate(0 24)">${QC.person(id,m)}</g>`),arms:{box:[36,76],pivot:[18,14],hand:[18,68],at:[[35,136],[95,136]],svg:pen(`<g transform="translate(18 14)">${QC.arm(id)}</g>`)}}}});
const jTell=(id,ph,how)=>new Promise(ok=>GXStory.play('s'+id,ph,ok,how));
const jMark=on=>`<path d="M12 1.500l3 6 6.600.900-4.800 4.600 1.200 6.500-6-3.200-6 3.200 1.200-6.500L2.400 8.400 9 7.500z" fill="${on?'#f2b01e':'#ddd2bb'}" stroke="${on?'#8a5a00':'#8c7d62'}" stroke-width="1.300" stroke-linejoin="round"/>`;
const jBtn=(cls,html,label,on)=>{const b=document.createElement('button');b.type='button';if(cls)b.className=cls;b.innerHTML=html;if(label)b.setAttribute('aria-label',label);b.addEventListener('click',on);return b};
const jKind=(st,easy)=>{const n=jSkill(st,jS().level,easy);return n<25?'Easy':n<60?'Good':'Tough'},jWith=st=>st.np>2?', with '+st.riv.slice(1).join(', ').replace(/, (\w+)$/,' and $1'):'';
const jOpts={journey:{wide:Q_PLACE.wide,tall:Q_PLACE.tall,markName:'star',done:'The spring is free. Farid has a well.',mark:jMark,
  figure:id=>QC.figure(id==='qays'?'twins':id),face:id=>({src:'media/camp-'+(id==='kamil'?'qays':id)+'.webp',ar:1}),me:()=>QC.figure('rider'),
  whoLine:d=>jKind(jSt(d),d.easy)+' rival'+(d.setup.n>2?'s':'')+jWith(jSt(d)),
  lostLine:c=>JR.res&&JR.res.m.won?'You won the game, but not the goal.':JR.res&&JR.res.m.margin>-10?'So close. Every coin you keep is a point.':c.opponent.name+' was ahead this time.',
  earned:()=>JR.res?`${JR.res.coins+(JR.res.chest?JR.res.chest.coins:0)} coins. You ${JR.res.m.score} points, best rival ${JR.res.m.score-JR.res.m.margin}.`:'',
  beforeStop:d=>{const s=jS();if(s.scenes[d.id])return null;s.scenes[d.id]=1;jPut();return jTell(d.id.slice(1),'before')},
  afterStop:(d,r)=>r.won&&!r.first?null:jTell(d.id.slice(1),r.won?'won':'lost',r.won?(JR.res.m.margin<=3?'close':JR.res.m.margin>=25?'big':''):''),
  cardButtons:c=>{const i=jIdx(c),ex=jExtras(i),s=jS();if(!jStopDone(s,i))return [];const b=[jBtn('gxj-sec','Scene again','',()=>{jTell(c.id.slice(1),'before').then(()=>jTell(c.id.slice(1),'won')).then(()=>GXJ.card(c))})];
    if(ex.length)b.unshift(jBtn('gxj-sec','More games here '+ex.filter(x=>s.stars[x]).length+'/'+ex.length,'',()=>jMore(i)));return b},
  buttons:()=>{const s=jS(),n=jLetters(),b=[jBtn('jhb',QC.box('4 18 92 68',jIcon,5)+`<span>Letters</span>${n}`,`Farid's letters: ${n} of 24`,jShelf),jBtn('jhb',`<img src="media/icon-coin.webp" alt=""><span>Camp</span>${s.coins}`,`Camp, ${s.coins} coins`,()=>jCamp())];
    if(G&&!G.over&&G.pl.some(p=>p.human))b.push(jBtn('jhb jrun','Back to the game','',()=>{jShut();closeModal()}));return b}}};
const jIcon='<path d="M10 24H90V80H10Z" fill="#fff6df"/><path d="M10 26L50 56L90 26" fill="none"/>';
GXJ.attach(jApi);
const jName=st=>st.stop>=0?'Stop '+(st.stop+1):'Extra game';
// ---------- open the map, start, finish ----------
function jOpen(){UI.modal='journey';render();GXJ.map()}
function jPlay(id,d){const st=J_STAGES[id-1];if(!st||!jUnlocked(jS(),id))return;resetScene();JR.on=true;JR.st=st;JR.res=null;JR.easy=!!(d&&d.easy);JR.def=d||null;UI.setup.np=st.np;UI.modal=null;jShut();
  jSetup(jEnv,st,{human:true,plv:'j7',level:jS().level,easy:JR.easy,perks:jS().equip.slice()});G.jlv=jS().level;G.jez=JR.easy?1:0;refresh()}
function jExit(){JR.on=false;JR.st=null;JR.def=null}
function jFinish(){if(JR.res||!G||!G.over||!JR.st)return JR.res;const s=jS(),st=JR.st,m=jMetrics(jEnv,st),stars=G.jez?Math.min(2,jStars(st,m)):jStars(st,m),first=stars>0&&!(s.stars[st.id]>0);
  JR.res=Object.assign(jRecord(s,st,stars,G.jlv||'medium'),{m,first});jPut();return JR.res}
function jEndCard(){const r=jFinish();if(r&&!r.shown){r.shown=1;setTimeout(()=>JR.st&&(JR.st.stop>=0?jEndStop:jEndExtra)(JR.st,r),0)}return ''}
function jEndStop(st,r){const c=J_CH[st.stop],m=r.m,won=r.stars>0;try{sfx('coins')}catch(e){}
  GXJ.result({def:JR.def||GXJ.prepare(c,G.jez),won,first:r.first,stars:r.stars,got:[won,won&&m.margin>=st.m2,won&&m.margin>=st.m3&&!G.jez],unlocks:r.first?c.unlock.filter(u=>u.type!=='chest'||r.chest):[],losses:jS().losses[st.id]||0}).then(v=>{
    if(v==='retry'||v==='easier')return GXJ.play(c.id,{easy:v==='easier'||!!G.jez});jOpen();if(v==='next'&&J_CH[st.stop+1])GXJ.card(J_CH[st.stop+1])})}
function jEndExtra(st,r){const i=jStopOf(st.id),m=r.m,won=r.stars>0;UI.modal='journey';render();GXJ.map({at:i});try{sfx('coins')}catch(e){}
  const again=()=>jPlay(st.id),more=()=>{jOpen();jMore(i)},b=won?[jBtn('gxj-go','More games here','',more),jBtn('gxj-sec','Play again','',again)]:[jBtn('gxj-go','Try again','',again),jBtn('gxj-sec','More games here','',more)];b.push(jBtn('gxj-sec','Map','',jOpen));
  GXJ.sheet(won?'Extra game won':'Extra game lost',`<p class="gxj-k">Extra game, ${esc(J_STOPS[i][2])}</p><h3>${won?'Won':m.won?'Won, but not the goal':'Not this time'}</h3><p class="jst3">${jMarks(r.stars)}</p><dl><dt>Goal</dt><dd>${esc(jGoalText(st))}</dd><dt>Earned</dt><dd>${esc(jOpts.journey.earned())}</dd></dl>`,b)}
const jMarks=n=>`<span class="gxj-marks" role="img" aria-label="${n} of 3 stars">${[0,1,2].map(k=>`<svg viewBox="0 0 24 20" aria-hidden="true">${jMark(k<n)}</svg>`).join('')}</span>`;
// ---------- cards over the map: the free games of a place, Farid's letters, the camp ----------
function jMore(i){const s=jS();GXJ.sheet('More games here',`<p class="gxj-k">${esc(J_STOPS[i][2])}</p><h3>More games here</h3><p class="gxj-line">As many or as few as you like. They bring coins, not letters.</p><ul class="jex">${jExtras(i).map(id=>{const st=J_STAGES[id-1],tw=jTwistText(st);
  return `<li><div><b>${esc(jGoalText(st))}</b><span>Against ${esc(st.riv.slice(0,st.np-1).concat(Array(Math.max(0,st.np-1-st.riv.length)).fill('another')).join(', ').replace(/, ([\w ]+)$/,' and $1'))}. ${esc(tw.join(' '))}</span></div>${jMarks(s.stars[id]||0)}<button type="button" class="gxj-sec" data-j="extra" data-id="${id}">Play</button></li>`}).join('')}</ul>`,[jBtn('gxj-sec','Back to the stop','',()=>GXJ.card(J_CH[i]))],GXJ.shut)}
function jShelf(){const n=jLetters(),L=window.JSTORY.letters,have=J_STOP_IDS.map((_,i)=>jStopDone(jS(),i));GXJ.sheet('The letters',`<h3>The letters</h3><p class="gxj-line">${n===24?'All forty were read in the end. These are the best.':n?'They lie along the road, always close to our tent.':'Somebody has been losing letters in the desert. Win a stop to find the first.'}</p><ol class="jlet">${L.map((t,i)=>have[i]?`<li value="${i+1}">${esc(t)}</li>`:'').join('')}</ol>`,[],GXJ.shut)}
function jCamp(tab){const s=jS(),slots=jSlots(s),y=JR.ov&&JR.ov.querySelector('.gxj-cb')?JR.ov.querySelector('.gxj-cb').scrollTop:0;let h=`<h3>${tab?'Trophies':'Camp'}</h3>`;
  if(!tab){h+=`<p class="gxj-line">${s.coins} coins. Your bag holds ${slots}, and ${s.equip.length} ${s.equip.length===1?'is':'are'} packed. Nobody starts ahead: what you pack is worth coins to every rival.</p>`;
    for(let t=1;t<=5;t++){const open=jTierOpen(s,t);h+=`<h4>${open?`${J_TIER_COST[t]} coins each`:`Opens after ${t-1} chest${t>2?'s':''}`}</h4><ul class="jex">`;for(const pk of J_PERKS.filter(p=>p.tier===t)){const own=s.owned.includes(pk.id),eq=s.equip.includes(pk.id);
      h+=`<li class="${eq?'on':''}"><div><b>${esc(pk.n)}</b><span>${esc(jPerkText(pk))}</span></div>${own?`<button type="button" class="gxj-sec" data-j="equip" data-id="${pk.id}" ${!eq&&s.equip.length>=slots?'disabled':''}>${eq?'Unpack':'Pack'}</button>`:`<button type="button" class="gxj-sec" data-j="buy" data-id="${pk.id}" ${open&&s.coins>=pk.cost?'':'disabled'}>Buy</button>`}</li>`}h+='</ul>'}}
  else{const tr=jTrophies(s);h+=`<p class="gxj-line">${s.plays} games played, ${s.wins} won, ${jTotalStars(s)} of ${J_STAGES.length*3} stars with all the extra games.</p>${tr.length?`<ul class="jtrl">${tr.map(t=>`<li><img src="media/ui-trophy.webp" alt="">${esc(t)}</li>`).join('')}</ul>`:'<p>Win stop 3 for the first trophy.</p>'}<h4>Board frame</h4><div class="jskins">${J_SKINS.map((k,i)=>{const own=i===0||s.chests.includes(i-1);return `<button type="button" class="gxj-sec" aria-pressed="${s.skin===k[0]}" data-j="skin" data-id="${k[0]}" ${own?'':'disabled'}>${esc(k[1].replace(' (default)',''))}</button>`}).join('')}</div>`}
  GXJ.sheet(tab?'Trophies':'Camp',h,[jBtn('gxj-sec',tab?'Camp':'Trophies and board frames','',()=>{JR.ov.querySelector('.gxj-cb').scrollTop=0;jCamp(!tab)})],()=>{jOpen()});JR.ov.querySelector('.gxj-cb').scrollTop=y}
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-j]');if(!b||b.disabled)return;const a=b.dataset.j,id=b.dataset.id,s=jS();e.preventDefault();
  if(a==='extra')return jPlay(+id);if(a==='buy'){if(jBuy(s,id))jPut();return jCamp()}if(a==='equip'){if(jEquip(s,id))jPut();return jCamp()}if(a==='skin'){s.skin=id;jPut();return jCamp(1)}});
