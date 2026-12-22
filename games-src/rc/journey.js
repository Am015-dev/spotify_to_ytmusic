// ---------- the journey "Who sank the Gull's Wake?": the story on the shared map (shell/gx-journey.js) and stage (shell/gx-story.js) ----------
// Stops: campaign.json. Words: journey-story.json. People: folk.js. Map: place.js. Backdrops: back.js. Difficulty: JOURNEY.md, journey-sim.js.
// A stop is a normal game with the stop's set-up. What the camp has at the start (def.start, scen.js campStart) is the help of the level, and it is said on the card.
UI.cmpDef=null;UI.cmpDone=false;
const CMP=window.CAMPAIGN,CMPKEY='gns-campaign-shipwreck',CHESTKEY='swi_chest';
const cmpRead=k=>{try{return JSON.parse(localStorage.getItem(k))}catch(e){return null}},cmpWrite=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}};
function campMetrics(g){return {won:!!(g.over&&g.over.win),rounds:g.round,wounds:g.stats.wounds,morale:g.morale,food:g.res.food+g.res.pfood,explored:g.stats.explored,crosses:(g.sc.crosses||[]).length,adaWounds:g.sc.ada||0}}
// an old save of the ten chapters keeps its place: the new stops before the furthest one count as passed
function campMigrate(){const p=cmpRead(CMPKEY);if(!p||!p.ch||p.road)return;let far=-1;CMP.chapters.forEach((c,i)=>{if(p.ch[c.id]&&p.ch[c.id].beaten)far=i});
  CMP.chapters.slice(0,far+1).forEach(c=>{if(!(p.ch[c.id]&&p.ch[c.id].beaten))p.ch[c.id]={beaten:true,passed:true,stars:0,tries:0,losses:0}});p.road=1;cmpWrite(CMPKEY,p)}
// the level is help, never a hidden rule: set-up and start of the level replace those of the stop
function campLevel(d,l){Object.assign(d.setup,(d.help||{})[l]||{});d.start=Object.assign({},d.setup.start);d.level=l;
  if(d.easy){const n=(d.help||{})[l==='hard'?'medium':'easy']||{};Object.assign(d.setup,n);const s=d.start=Object.assign({},n.start);if(l==='easy'){s.food=(s.food||0)+2;s.wood=(s.wood||0)+2;s.wxFrom=0}}
  // the sea chest: a thing we chose is always among the starting items, in place of a random one
  d.chest=d.setup.scen==='raiders'?[]:(cmpRead(CHESTKEY)||[]).filter(Boolean).slice(0,d.setup.items);if(d.chest.length)d.start.chest=d.chest}
const listWords=a=>a.length<2?a.join(''):a.slice(0,-1).join(', ')+' and '+a[a.length-1];
function campWho(d){const s=d.setup;return 'With '+listWords(s.chars.map(k=>'the '+CHARS[k].n).concat(s.friday?['Friday']:[],s.dog?['the dog']:[]))+'.'}
function campStartLine(d){const s=d.start||{},S=d.setup,o=[],c=[];
  if(S.scen==='raiders')o.push('From the wreck: '+listWords(SCENARIOS.raiders.fixedItems.map(k=>ITEMS[k].n))+'.');else o.push(S.items?pl(S.items,'item')+(d.chest.length?` (${listWords(d.chest.map(k=>ITEMS[k].n))}${S.items>d.chest.length?' among them':''})`:'')+' from the wreck.':'No items from the wreck.');
  if(s.shelter)c.push('a shelter');if(s.roof)c.push('roof '+s.roof);if(s.pal)c.push('palisade '+s.pal);if(s.weapon)c.push('weapon '+s.weapon);if(s.food)c.push(s.food+' food');if(s.wood)c.push(s.wood+' wood');if(s.fur)c.push(s.fur+' fur');
  (s.built||[]).forEach(k=>c.push((INVENTIONS[k]||SCENARIOS[S.scen].invs[k]).n));if(s.tools)c.push(s.tools+' of the 9 tools');
  if(c.length)o.push('In camp: '+listWords(c)+'.');if(s.wxFrom===0)o.push('No storms.');else if(s.wxFrom)o.push('Storms only from day '+s.wxFrom+'.');
  if(S.diff!=='standard')o.push(S.diff==='easy'?'Kinder morning cards.':'Harsher morning cards.');return o.join(' ')}
// after the first three bosses: one of two things from the sea chest
const CHEST=[['hammer','rum'],['stormglass','bible'],['pistol','biscuits']];
function campChest(d){const i=d.act-1,have=cmpRead(CHESTKEY)||[];if(!d.boss||!CHEST[i]||have[i])return Promise.resolve();
  return new Promise(done=>{GXJ.map({at:CMP.chapters.findIndex(c=>c.id===d.id)});GXJ.sheet('The sea chest','<h3>One of these comes along</h3><p class="gxj-line">From now on it is always one of your starting items. The other one stays here.</p>',CHEST[i].map(k=>{const b=document.createElement('button');b.type='button';b.className='gxj-sec swi-chest';
    b.innerHTML=`<img src="${ART_DIR}item-${k}.webp" alt=""><b>${esc(ITEMS[k].n)}</b><span>${esc(plain(ITEMS[k].x))}</span>`;b.addEventListener('click',()=>{have[i]=k;cmpWrite(CHESTKEY,have);GXJ.shut();done()});return b}))})}
function campGrow(){const p=GXC.progress().ch,won={};let act=1;for(const c of CMP.chapters){const s=p[c.id]||{};if(s.beaten&&!s.passed)won[c.id]=true;act=c.act;if(!s.beaten)break}PLACE.grown={won,act}}
function campHow(d,r){const g=G;if(!g||!r.won)return '';const life=Math.min(...g.chars.filter(c=>!c.npc).map(c=>CHARS[c.k].die-c.w)),by=d.goal.value&&d.goal.value.byDay||(d.goal.type==='mission'?g.rounds:0);return life<=2||by&&g.round>=by?'close':''}
function campInit(){if(typeof GXC==='undefined'||typeof GXJ==='undefined'||!CMP)return;campMigrate();
  const T={};FOLK.things.forEach(n=>T[n]={svg:FOLK.thing(n)});
  GXStory.init({story:window.JSTORY,theme:'swi-story',things:T,figures:who=>FOLK.WHO[who]||who==='dog'?FOLK.actor(who):null,colours:who=>(FOLK.WHO[who]||{}).n,
    backdrops:n=>{const r=document.querySelector('.gxs-stage').getBoundingClientRect();return BACK(n,r.width,r.height)}});
  const story=GXStory.hooks({how:campHow}),fig=c=>({src:FOLK.src(c),ar:120/206}),face=c=>{const p=(CMP.cast[c]||{}).portrait;return p?{src:'media/'+p}:{src:FOLK.src(c)}};
  GXC.init({game:'shipwreck',artBase:'media/',data:CMP,isWon:g=>!!(g.over&&g.over.win),metrics:campMetrics,onExit(){openStart()},seats:g=>g.chars.map((c,i)=>({name:c.nm,me:i===0})),
    startChapter(def){const s=def.setup;UI.setup0=UI.setup0||UI.setup;UI.setup=Object.assign({},UI.setup,{scen:s.scen,chars:s.chars.slice(),ai:{},friday:s.friday,dog:s.dog,items:s.items,diff:s.diff});UI.cmpDef=def;if(UI.resume){const g=UI.resume;UI.resume=null;loadGame(g)}else beginGame()},
    journey:{wide:PLACE.wide,tall:PLACE.tall,markName:'shell',done:'Everybody is alive.',figure:fig,face,me:()=>fig('carpenter'),
      mark:on=>`<path d="M12 18.500L2.500 9Q3 1.500 12 1.500T21.500 9z" fill="${on?'#f08a5a':'#e2d3ac'}" stroke="${on?'#8a3518':'#94835c'}" stroke-width="1.500" stroke-linejoin="round"/><path d="M12 17V3M11 16L6.500 4.500M13 16L17.500 4.500" stroke="${on?'#8a3518':'#94835c'}" stroke-width="1.200" fill="none"/>`,
      levelSetup:campLevel,startLine:campStartLine,whoLine:campWho,lostLine:()=>'The island wins today. Everybody is back in camp, and you can try again.',showReward:()=>false,
      beforeStop:story.beforeStop,afterStop:(d,r)=>Promise.resolve(story.afterStop(d,r)).then(()=>r.won?campChest(d):null).then(campGrow,campGrow)}});
  const go=GXC.open;GXC.open=function(){campGrow();return go.apply(this,arguments)}}
function campOpen(){if(typeof GXC==='undefined')return;G=null;UI.modal='start';render();GXC.open()}
// a saved game of a stop goes on as that stop, so that its end still counts
function campResume(g){UI.resume=g;if(g.cmp.level)GXC.progress().level=g.cmp.level;GXC.play(g.cmp.id,{easy:!!g.cmp.easy})}
// the game is over in a stop: hand it to the journey's result once
function campOver(){if(typeof GXC==='undefined'||!GXC.active()||!G||!G.over)return false;if(!UI.cmpDone){UI.cmpDone=true;UI.overSeen=true;const g=G;setTimeout(()=>{try{localStorage.removeItem(SAVE)}catch(e){}GXC.finish(g)},400)}return true}
// one line for the title: where the journey stands
function campLine(){try{const p=GXC.progress().ch,ch=CMP.chapters,i=ch.findIndex(c=>!(p[c.id]&&p[c.id].beaten));return i<0?`All ${ch.length} stops done`:i?`Stop ${i+1} of ${ch.length}: ${ch[i].title}`:`${ch.length} stops: who sank our ship?`}catch(e){return ''}}
// the stop being played, for the goal bar and goal card
function campDef(){return typeof GXC!=='undefined'&&GXC.active&&GXC.active()||null}
campInit();
