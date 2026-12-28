// Sweep: whole games through the real page with taps only (a pawn, a lit place, an answer, Start the day), at the owner's phone and laptop size and the two
// smallest sizes. Fails on: page errors, a lit place that refuses the pawn, a place that is legal but not lit, numbers on screen != engine, a screen that
// does not move on for 8 s, sideways scroll, the start button or a pawn off screen, the board changing size while planning.
// usage: node sweep.js [gamesPerSize=4] [firstSeed=101]   URL=... for a served page (default: this folder's build through scripts/gx-serve.js)
const {chromium}=require(process.env.PW||'playwright');const gx=require('../scripts/gx-serve.js');
const QUICK=!!process.env.QUICK,N=+(process.argv[2]||(QUICK?1:4)),SEED0=+(process.argv[3]||101);let bad=0,games=0,days=0,wins=0;let URL;
const SC=process.env.SCEN?[process.env.SCEN]:['marooned','hexed','stranded','settlers','volcano','raiders'].concat(process.env.X?['doctor','captain','cages','clocks','cove','survey1','survey2','survey3','survey4','survey5']:[]),XP=process.env.X,SIZES=XP?[[402,724,1],[2048,1085,0]]:[[402,724,1],[2048,1085,0],[375,667,1],[1366,768,0]];   // X=all or a list of parts: with the added boxes
async function one(b,[W,H,touch],seed){const c=await b.newContext({viewport:{width:W,height:H},isMobile:!!touch,hasTouch:!!touch});const p=await c.newPage();const tag=`${W}x${H} seed ${seed}`,prob=m=>{bad++;console.log(tag,'PROBLEM',m)};
  p.on('pageerror',e=>prob('page error '+e.stack.split('\n').slice(0,4).join(' ')));p.on('console',m=>{if(m.type()==='error'&&!/Failed to load|ERR_/.test(m.text()))prob('console '+m.text().slice(0,200))});
  await p.goto(URL,{waitUntil:'domcontentloaded'});await p.waitForFunction(()=>typeof UI!=='undefined'&&UI.modal==='start');
  await p.evaluate(([s,sc,n,xp])=>{ANIM=0;AIDELAY=0;setSeed(s);const o=UI.setup;o.scen=sc;o.diff=['easy','standard','hard'][s%3];o.chars=['carpenter','cook','explorer','soldier'].slice(0,n);o.friday=n<=2;o.dog=n===1;if(xp!=='def')o.x={};if(xp&&xp!=='def')for(const k in XPARTS)if(xp==='all'||xp.split(',').includes(k))o.x[k]=1;if(xp==='all'){const c=Object.keys(XCREW);o.x.crew=c[s%c.length];if(s%2)o.x.hdog=1;if(s%3===0&&n<4)o.chars=['gamer','sailor','cook'].slice(0,n)}renderModal()},[seed,SC[seed%SC.length],1+seed%4,XP]);
  const tap=async sel=>{const l=p.locator(sel).first();if(touch)await l.tap({timeout:4000});else await l.click({timeout:4000})};
  await tap(seed%5===0&&!XP?'[data-a=lesson]':'[data-a=start]');await tap('[data-a=begin]');let r=seed*7919;const rnd=n=>(r=(r*1103515245+12345)%2147483648)%n;
  let last='',at=Date.now();
  for(let step=0;step<1500;step++){const s=await p.evaluate(()=>{const v=e=>{const q=e.getBoundingClientRect();return q.width>0&&q.left>=-1&&q.right<=innerWidth+1&&q.top>=-1&&q.bottom<=innerHeight+1};
      const o={over:!!G.over&&!T.busy,win:!!(G.over&&G.over.win),ask:!!T.ask&&!!G.q,opts:G.q?G.q.opts.length:0,plan:planning(),next:!!document.querySelector('[data-a=nextday]'),sig:[G.round,G.logN,T.done,placedIds().size,UI.hold,!!G.q].join(),day:G.round,err:[]};
      if(document.documentElement.scrollWidth>innerWidth+1)o.err.push('sideways scroll');
      if(o.plan){const c=committed();for(const k of ['wood','fur'])if(+document.querySelector(`.store[data-k=${k}] b`).textContent!==G.res[k]-c[k])o.err.push(k+' on screen is not what we have');
        const sb=document.querySelector('[data-a=start-day]');if(sb?!v(sb):innerWidth>760||!allPawns().some(q=>q.c!=null&&mine(q)&&!placedIds().has(q.id))&&!UI.open&&!UI.hold)o.err.push('start button off screen: '+document.querySelector('#say').innerText.replace(/\s+/g,' ').slice(0,160));const off=[...document.querySelectorAll('#tray .pw')].filter(e=>!v(e)).length;if(off)o.err.push(off+' pawns off screen');
        o.R=document.documentElement.style.getPropertyValue('--R');o.free=allPawns().filter(q=>mine(q)&&!placedIds().has(q.id)).map(q=>q.id);
        if(UI.hold){o.lit=[...document.querySelectorAll('#board .lit>[data-id]')].map(e=>/^h\d/.test(e.dataset.id)?'c'+e.dataset.id.slice(1):e.dataset.id).filter((x,i,a)=>a.indexOf(x)===i);const all=[...document.querySelectorAll('#board [data-id]')].map(e=>/^h\d/.test(e.dataset.id)&&G.scen==='hexed'?'c'+e.dataset.id.slice(1):e.dataset.id);for(const id of all){const j=jobOf(id);if(!j)continue;const ok=!placeWhy(UI.hold,j.type,j.tgt,j.alt);if(ok!==o.lit.includes(id))o.err.push(id+(ok?' is legal but not lit':' is lit but not legal'))}}
        o.need=allPawns().filter(q=>q.c!=null&&mine(q)&&!placedIds().has(q.id)).length;o.prob=planProblems()[0]}
      return o});
    for(const e of s.err)prob(`day ${s.day}: ${e}`);if(bad>30)break;
    if(s.R){if(one.R&&one.R!==s.R&&one.k===tag)prob('the board changed size '+one.R+' to '+s.R);one.R=s.R;one.k=tag}
    if(s.sig!==last){last=s.sig;at=Date.now()}else if(Date.now()-at>8000){prob('stuck on day '+s.day+' '+JSON.stringify(s).slice(0,300));break}
    if(s.over){games++;if(s.win)wins++;days+=s.day;break}
    try{if(await p.locator('[data-a=stagenext],[data-a=stagego]').count())await tap('[data-a=stagenext],[data-a=stagego]');
      else if(s.ask)await tap(`#say [data-ans="${rnd(s.opts)}"]`);else if(s.next)await tap('[data-a=nextday]');
      else if(s.plan){if(!s.need&&!s.prob){await p.evaluate(()=>{UI.open=UI.idea=null;paint()});await tap('[data-a=start-day]')}
        else if(s.lit){const L=s.lit.filter(x=>x!=='work');if(!L.length){await p.evaluate(()=>{UI.hold=null;clearPlan();refresh()});continue}const id=L[rnd(L.length)];const isle=/^[xgc]\d|^s_([a-z]{1,2}\d|turn|clear|sound|islet|temple|chart|beach|trail|dig|sh\d|v\d|city)/.test(id);if(touch)await tap(`#tabs [data-page=${isle?'isle':'camp'}]`);if(touch)await p.waitForTimeout(60);
          const el=/^c\d/.test(id)?'h'+id.slice(1):id;await p.evaluate(id=>{const e=document.querySelector(`#board [data-id="${id}"]`);e.scrollIntoView({inline:'nearest',block:'nearest',behavior:'instant'});},el);const n0=await p.evaluate(()=>placedIds().size);await p.locator(`#board [data-id="${el}"]`).first().click({timeout:4000,position:id[0]==='x'?undefined:/^c\d/.test(id)?await p.evaluate(q=>{const r=document.querySelector(`#board [data-id="${q}"]`).getBoundingClientRect();return {x:r.width/2,y:r.height*.16}},el):{x:12,y:24}});if(await p.evaluate(()=>placedIds().size)!==n0+1)prob(id+' was lit but did not take the pawn')}
        else{const ch=s.free.filter(x=>/^c/.test(x)),L=ch.length?ch:s.free;if(!L.length){await p.evaluate(()=>{clearPlan();refresh()});continue}await tap(`#tray [data-pawn="${L[rnd(L.length)]}"]`)}}
      else await p.waitForTimeout(25)}catch(e){prob('tap: '+e.message.split('\n').filter(l=>/exceeded|intercepts|waiting for loc|outside/.test(l)).slice(0,4).join(' | ').slice(0,420))}}
  await c.close()}
(async()=>{let srv=null;if(process.env.URL||process.env.GX_URL)URL=process.env.URL||process.env.GX_URL.replace(/\/$/,'')+'/shipwreck-isle/';else URL=await gx.url('shipwreck-isle',{file:__dirname+'/shipwreck.html'});
  const b=await chromium.launch(process.env.CHROME?{executablePath:process.env.CHROME}:{});const jobs=[];for(let g=0;g<N;g++)for(const z of SIZES)jobs.push([z,SEED0+jobs.length]);
  await Promise.all([0,1,2,3].map(async()=>{while(jobs.length){const [z,s]=jobs.shift();await one(b,z,s).catch(e=>{bad++;console.log('ERR',z,s,e.message.split('\n')[0])})}}));await b.close();
  console.log(`sweep: ${games} games to the end, ${wins} won by random play, ${(days/Math.max(1,games)).toFixed(1)} days each, ${bad} problems`);process.exit(bad||!games?1:0)})();
