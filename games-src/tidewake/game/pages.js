// ===================== Tidewake: the pages around the table =====================
// Title, Quick game, Other ways to play, Friends (all inside #start), the Menu (6 entries) and Settings. One button (.b), one switch (.sw), one choice row (.ch).
UI.page='home';
const DIFF=[['easy','Easy','Rivals often lay the first tile they see.'],['medium','Medium','Rivals sail with care and take their chances.'],['hard','Hard','Rivals plan ahead and try to sink you.']];
const DIFF_LV={easy:'easy',medium:'normal',hard:'hard'};
const EXPS=PRINTED_ONLY?[]:[['cannon','Deck Cannon','Shoots a leviathan that is about to sink you.'],['rift','Rift Gate','Throws junks to another square. It stays all game.'],['wave','Rogue Wave','Sweeps one row. Roll high or capsize.'],['maelstrom','Maelstrom','A whirlpool that swallows what it enters.']];
const expArt=k=>k==='rift'?gateArt():k==='cannon'?cannonArt():k==='wave'?`<svg class="cardart" viewBox="0 0 100 100"><rect x="3" y="3" width="94" height="94" rx="10" fill="#cfe6ee" stroke="#10262d" stroke-width="3"/><path d="M10 82C18 40 40 14 64 20C84 26 86 48 70 54C72 42 58 38 52 48C46 66 66 78 90 82Z" fill="#2f7fc4" stroke="#10262d" stroke-width="4" stroke-linejoin="round"/><path d="M25 70C32 46 46 32 60 31" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round"/></svg>`
  :`<svg class="cardart" viewBox="0 0 100 100"><rect x="3" y="3" width="94" height="94" rx="10" fill="#0d3f4c" stroke="#10262d" stroke-width="3"/><g fill="none" stroke-linecap="round"><path d="M86 50A36 36 0 0 0 46 14M14 50A36 36 0 0 0 54 86" stroke="#fff" stroke-width="7"/><path d="M50 26A24 24 0 0 0 26 53M50 74A24 24 0 0 0 74 47" stroke="#8fd6d0" stroke-width="7"/></g><circle cx="50" cy="50" r="7" fill="#10262d" stroke="#fff" stroke-width="3"/></svg>`;
const bt=(t,at,o)=>{o=o||{};return `<button type="button" class="bn${o.go?' go':''}${o.cls?' '+o.cls:''}" ${at}><span>${t}</span>${o.sub?`<small>${o.sub}</small>`:''}</button>`};
const sw=(on,at,t,sub,ic)=>`<button type="button" class="sw" role="switch" aria-checked="${on?'true':'false'}" ${at}>${ic?`<span class="ic">${ic}</span>`:''}<span class="tx"><b>${t}</b><small>${sub}</small></span><i aria-hidden="true"></i></button>`;
const ch=(at,cur,l,lab)=>`<div class="ch" role="radiogroup" aria-label="${lab}">${l.map(([v,t])=>`<button type="button" role="radio" aria-checked="${String(v)===String(cur)}" ${at} data-v="${v}">${t}</button>`).join('')}</div>`;
const steps=(at,v,lo,hi,txt)=>`<div class="stp"><button type="button" ${at} data-v="${v-1}" aria-label="Fewer"${v<=lo?' disabled':''}>&minus;</button><output>${txt}</output><button type="button" ${at} data-v="${v+1}" aria-label="More"${v>=hi?' disabled':''}>+</button></div>`;
const sheet=(title,body,back,foot)=>`<div class="pg"><header><button type="button" class="bn bk" data-pg="${back||'home'}"><span>Back</span></button><h1>${title}</h1></header><div class="pgb">${body}</div>${foot?`<footer>${foot}</footer>`:''}</div>`;
const levelOf=s=>{const l=s.seats.slice(1,Math.max(2,s.np)).map(x=>x.lv);return l.every(x=>x===l[0])?{easy:'easy',normal:'medium',hard:'hard'}[l[0]]:''};
const soloV=v=>v==='solo'||v==='easysolo';
function contLine(){const g=savedGame();if(!g)return '';const j=lsGet('tw_ui1',{}).jr,v=j&&JR.byId(j.id);return `${v?'Voyage '+(JR.index(j.id)+1):'Full game'}, turn ${g.turn}`}
const xrest=(s,k)=>!!s.noMon&&!soloV(s.variant)&&k!=='rift';   // without leviathans only the gate has something to do
const xon=s=>EXPS.filter(x=>s.exp[x[0]]&&!xrest(s,x[0]));
const xplays=k=>G&&UI.started?!!G.exp[k]:xon(UI.setup||defaultSetup()).some(x=>x[0]===k);   // does this extra play: on the table, or on the title in the choice
const xsub=s=>{const k=xon(s).length;return k?`with ${k} extra${k>1?'s':''}`:'base box only'};
const xline=s=>{const on=xon(s);return on.length?`With ${on.length} extra${on.length>1?'s':''}: ${on.map(x=>x[1]).join(', ')}`:'Base box only'};
function homeHTML(){const s=UI.setup,n=soloV(s.variant)?1:teamN(s),r=n-1,fg=FG.saved(),first=!!fg||firstTime()&&!FG.done(),sv=!!savedGame()&&!NET.on;const J=(go)=>bt('Journey','data-pg="journey" id="storybtn"',{go,sub:JR.line()}),F=(go)=>bt('First game',`data-fg="go" aria-label="${fg?'Play on: first game, stage '+fg.stage+' of 4':'Play your first game'}"`,{go,sub:fg?`Go on: stage ${fg.stage} of 4`:FG.done()?'Play it again':'New here?'});
  return `<svg class="tart" aria-hidden="true"><image href="media/title.webp" width="100%" height="100%" preserveAspectRatio="xMidYMid slice"/></svg><div class="home"><div class="nm"><h1>Tidewake</h1><p>Lay the current, sail its line. The last junk afloat wins.</p></div><nav>
   ${sv?bt('Continue','data-a="cont"',{go:!first,sub:contLine()}):''}
   ${NET.on?'':first?F(1):J(!sv)}
       <div class="rw big">${bt('Play','data-pg="quick" id="quickgo"',{sub:(n===1?'Solo':`The full game, ${r} rival${r>1?'s':''}`)+(PRINTED_ONLY?'':', '+xsub(s))})}${NET.on?'':first?J():F()}</div>
   ${bt('Boxes and cards','data-a="boxes"',{cls:'bxb'})}
   <div class="rw">${bt(NET.on?'Online game':'Friends','data-pg="friends"')}${bt('Settings','data-gx="optd"')}${bt('Rules','data-gx="rulesd"')}</div></nav></div>`}
function quickHTML(){const s=UI.setup,onl=isHost(),solo=soloV(s.variant),n=solo?1:teamN(s),ppl=s.seats.slice(0,n).filter(x=>x.h).length,lv=levelOf(s);
  const what=solo?'Alone against the deep':s.variant==='teams'?`${n} captains, two teams`:ppl>1?`${ppl} people at this screen, ${n-ppl} computer${n-ppl===1?'':'s'}`:ppl===0?'The computers play, you watch':'';
  return sheet('The full game',`${PRINTED_ONLY?'':`<section class="xtop"><p class="xl"><b>${xline(s)}</b></p><div class="row"><button type="button" class="btn small" data-a="expall" data-v="0">Base box only</button><button type="button" class="btn small" data-a="expall" data-v="1">All extras</button></div></section>`}
    <section><h2>Difficulty</h2>${ch('data-a="diff"',lv,DIFF.map(d=>[d[0],d[1]]),'Difficulty')}<p>${(DIFF.find(d=>d[0]===lv)||[0,0,'Each rival has its own level.'])[2]}</p></section>
    ${solo?'':`<section><h2>Captains</h2>${steps('data-a="np"',n,s.variant==='teams'?4:2,8,onl?`${n} junks`:ppl===1&&s.variant!=='teams'?`You and ${n-1} rival${n>2?'s':''}`:`${n} junks`)}</section>`}
    ${PRINTED_ONLY?'':`<section><h2>Expansions</h2>${EXPS.map(([k,t,l])=>{const z=xrest(s,k);return sw(s.exp[k]&&!z,`data-a="expsw" data-k="${k}"${z?' disabled':''}`,t,z?'Rests: this game has no leviathans.':l,expArt(k))}).join('')}</section>`}
    <section class="more">${what?`<p><b>${what}</b></p>`:''}${bt('Other ways to play','data-pg="ways"',{sub:'Share the screen, teams, solo'+(PRINTED_ONLY?'':', calm sea')})}</section>`,onl?'friends':'home',bt('Set sail','data-a="start" id="startbtn"',{go:1,sub:PRINTED_ONLY?'':xsub(s)}))}
function waysHTML(){const s=UI.setup,solo=soloV(s.variant),n=solo?1:teamN(s),ppl=s.seats.slice(0,n).filter(x=>x.h).length,lev=s.noMon?'none':s.calmV?'calm':'full';
  const GOAL={std:'Last junk afloat wins.',teams:'Two teams, every other seat. You may lay a tile for your partner.',solo:'Outlast all ten leviathans on your own.',easysolo:'Stay afloat for 24 turns on your own.'},LV={full:'Six leviathans at the start.',calm:'Only three leviathans at the start.',none:'No leviathans at all, only junks and the edge.'};
  return sheet('Other ways to play',`<section><h2>What to win</h2>${ch('data-a="var"',s.variant||'std',[['std','Last afloat'],['teams','Teams'],['solo','Solo'],['easysolo','Short solo']].filter(v=>!PRINTED_ONLY||v[0]!=='easysolo'),'What to win')}<p>${GOAL[s.variant||'std']}</p></section>
   ${isHost()?'':`<section><h2>People at this screen</h2>${steps('data-a="ppl"',ppl,0,n,ppl===0?'Watch only':ppl===1?'Just me':`${ppl} people`)}<p>${ppl>1?'Hands stay hidden while you pass the device.':ppl?'The computers play every other junk.':'The computers play each other.'}</p></section>`}
   ${solo?'':`<section><h2>Leviathans</h2>${ch('data-a="levs"',lev,[['full','Six'],['calm','Three'],['none','None']].filter(v=>!PRINTED_ONLY||v[0]!=='calm'),'Leviathans')}<p>${LV[lev]}</p></section>`}
   <section><h2>Your sail</h2><div class="cols" role="radiogroup" aria-label="Your sail">${COL.map((c,k)=>`<button type="button" role="radio" aria-checked="${k===s.seats[0].col}" aria-label="${c.name}" data-a="mycol" data-v="${k}"><img alt="" src="${junkURL(k,{uid:'c'+k})}"></button>`).join('')}</div></section>`,'quick',bt('Done','data-pg="quick"',{go:1}))}
function friendsHTML(){return sheet('Play with friends',`<section class="net"><div id="netblock">${onlineInner()}</div></section><section><p>Sitting together? Share this screen: Play, then Other ways to play.</p></section>`,'home',isHost()?bt('Choose the game','data-pg="quick"',{go:1}):'')}
function renderStart(){const el=$('#start');UI.setup=UI.setup||defaultSetup();const p=UI.page;el.dataset.page=p;if(p!=='journey')el.classList.remove('jr');
  el.innerHTML=p==='quick'?quickHTML():p==='ways'?waysHTML():p==='friends'?friendsHTML():p==='journey'?JR.html():homeHTML()}
function goPage(p){if(p==='lessons'){tutStart();return}if(p==='journey'&&!JR.cabinOn()){UI.page='home';renderStart();JR.open();return}UI.page=p;renderStart();const e=$('#start .pgb');if(e)e.scrollTop=0}
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-pg]');if(!b)return;e.stopPropagation();sfx('click');GX.close();goPage(b.dataset.pg)},true);
function showStart(){if(isClient()){hideStart();return}UI.started=false;clearTimeout(UI.tm);UI.gen++;UI.busy=false;if(UI.rollWait)UI.rollWait();try{sndLoop('sea_loop',false);musicStop(.4);TWKit.setLegal([]);TWKit.ghost(null)}catch(e){}$('#start').hidden=false;GX.close();UI.page='home';renderStart()}
function hideStart(){$('#start').hidden=true}
function setLevel(s,v){for(let i=1;i<8;i++)s.seats[i].lv=DIFF_LV[v]}
function startAction(a,t){const s=UI.setup=UI.setup||defaultSetup();const D=t.dataset,ppl=s.seats.slice(0,soloV(s.variant)?1:teamN(s)).filter(x=>x.h).length;
  const seats=k=>s.seats.forEach((x,i)=>{x.h=i<k});
  switch(a){
  case 'diff':setLevel(s,D.v);break;
  case 'np':s.np=+D.v;if(s.variant==='teams')s.np=Math.max(4,Math.min(8,+D.v>teamN(s)-1&&+D.v%2?+D.v+1:+D.v%2?+D.v-1:+D.v));seats(Math.min(ppl,s.np));break;
   case 'expsw':s.exp[D.k]=s.exp[D.k]?0:1;break;
   case 'expall':EXPS.forEach(x=>{s.exp[x[0]]=+D.v});break;
  case 'var':s.variant=D.v==='std'?null:D.v;if(s.variant==='teams')s.np=teamN(s);seats(soloV(s.variant)?Math.min(1,ppl):ppl);break;
  case 'ppl':seats(+D.v);s.mode=+D.v===0?'watch':+D.v===1?'me':'hot';break;
  case 'levs':s.noMon=D.v==='none';s.calmV=D.v==='calm';break;
  case 'mycol':{const v=+D.v,j=s.seats.findIndex((x,k)=>k&&x.col===v);if(j>0)s.seats[j].col=s.seats[0].col;s.seats[0].col=v;break}
  case 'start':if(!$('#start').hidden){lsSet('tw_setup',s);startGame(JSON.parse(JSON.stringify(s)));return}return;
  case 'cont':if(NET.on)return;resumeSaved();return;
  default:return}
  lsSet('tw_setup',s);const y=($('#start .pgb')||{}).scrollTop||0;renderStart();const e=$('#start .pgb');if(e)e.scrollTop=y}
// ---------- the Menu: six doors ----------
function renderMenu(){const play=!!(G&&UI.started),cl=isClient();$('#setbody').innerHTML=`<nav class="mn">
  ${bt('Continue','data-gx="close"',{go:1})}
  ${bt('Rules','data-gx="rulesd"')}
  ${bt('Boxes and cards','data-a="boxes"')}
  ${cl||NET.on?'':bt('Practise one rule','data-m="lessons"')}
  ${bt('Settings','data-gx="optd"')}
  ${cl||!play?'':bt(UI.jr?'Start this voyage again':UI.fg?'Start this stage again':'New game','data-m="again"')}
  ${cl||NET.on?bt('Leave the online game','data-a="netleave"'):bt(UI.jr?'Leave to the sea chart':'Leave to the title','data-m="leave"')}</nav>`}
const REVEAL=[[.5,'Slow'],[1,'Normal'],[2,'Fast'],[5,'Very fast']];
function renderSettings(){const b=$('#optbody');if(!b)return;const tips=typeof GXH!=='undefined'&&GXH.enabled(),dev=/[?&]dev=1/.test(location.search);
  b.innerHTML=`<div class="opts-l"><section><h3>Sound</h3>${sw(SND.on,'data-a="snd"','Sounds','Dice, waves and creaking wood')}${sw(SND.music,'data-a="mus"','Music','A quiet tune at sea')}${bt('Choose the songs','data-a="musicpick"')}</section>
  <section><h3>Play</h3><div class="fld"><b>Speed of the other captains</b>${ch('data-a="speed"',UI.speed,REVEAL,'Speed')}</div>${sw(!!UI.autoRoll,'data-a="autoroll"','Roll my dice for me','Your turn starts without a tap')}${sw(UI.anim,'data-a="animtog"','Moving pieces','Off: every move is shown at once')}${sw(tips,'data-m="tips"','Tips','A short hint the first time something is new')}</section>
  ${dev?`<section><h3>For testing</h3><div class="row">${window.TWFX?TWFX.menuHTML('bn'):''}${window.PerfHUD&&PerfHUD.buttonsHTML?PerfHUD.buttonsHTML('bn'):''}${sw(K3D(),'data-m="3d"','3D table','Carved models, softer picture')}</div></section>`:''}</div>`}
const K3D=()=>lsGet('tw_3d',0)===1;
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-m]');if(!b||!b.closest('.gx-drawer'))return;const m=b.dataset.m;
  if(m==='lessons'){GX.close();tutStart()}
  else if(m==='again'){GX.close();if(UI.jr)JR.sail();else if(UI.fg)FG.begin(UI.fg.stage);else{UI.page='quick';showStart();goPage('quick')}}
  else if(m==='leave'){const j=UI.jr;GX.close();showStart();if(j)goPage('journey')}
  else if(m==='tips'){GXH.setEnabled(!GXH.enabled());renderSettings()}
  else if(m==='3d'){lsSet('tw_3d',K3D()?0:1);saveAll();location.reload()}
  else return;sfx('click')});
