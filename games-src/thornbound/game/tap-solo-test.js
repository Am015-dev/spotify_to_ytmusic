// A whole solo game by real touches only, from the title to the end screen, with the Thorns that ask the player something (9, 11, 15).
//   node tap-solo-test.js [sizes=402x724,2048x1146] [parts of the expansion, e.g. market,beasts] [players 1-4]: with parts a game against computers instead   Exit code 1 on any problem. Touches: the pointing finger, else the glowing thing, else a button of the question.
const PW=(()=>{try{return require('/opt/node-tools/node_modules/playwright')}catch(e){return require('playwright')}})();
const html=require('fs').readFileSync(__dirname+'/thornbound.html'),sleep=ms=>new Promise(r=>setTimeout(r,ms));
const SIZES=(process.argv[2]||'402x724,2048x1146').split(',').map(s=>s.split('x').map(Number));PARTS=process.argv[3]||'',NP=process.argv[4]||(PARTS?'2':'1');let bad=0;
async function run(b,W,H){const tag=W+'x'+H,ph=W<900,say=m=>{bad++;console.log('PROBLEM '+tag+': '+m)};
  const ctx=await b.newContext({viewport:{width:W,height:H},isMobile:ph,hasTouch:true});
  await ctx.route('**/*',r=>new URL(r.request().url()).host==='gns.test'?r.fulfill({status:200,contentType:'text/html',body:html}):r.abort());
  const p=await ctx.newPage();p.on('pageerror',e=>say('PAGE ERROR '+e.message));p.on('console',m=>{if(/ENGINE|move rejected/.test(m.text()))say(m.text().slice(0,300))});await p.goto('https://gns.test/'+(ph?'?phone=1':''));await sleep(1200);
  await p.evaluate(x=>{localStorage.setItem('tb_played','1');localStorage.setItem('tb_x2',x)},PARTS);
  for(const s of ['[data-a=play]','[data-a=np][data-v="'+NP+'"]'].concat(NP==='1'?['[data-a=solop][data-v=plain]']:[],['[data-a=start][data-start=go]'])){await p.locator(s+':visible').first().tap();await sleep(250)}
  await p.evaluate(()=>{UI.speed=8;if(!G.sim)return;G.sim.main=9;G.sim.side=[11];G.sim.deck=[15,9,11,15,9,11].slice(0,G.sim.deck.length)});
  const t0=Date.now(),kinds={},cards=new Set();let taps=0,last='',lastT=Date.now(),ends=null;
  while(Date.now()-t0<900000){
    const s=await p.evaluate(()=>{if(G.over)return {over:1};const vis=e=>{if(!e)return null;const r=e.getBoundingClientRect();if(!r.width||r.bottom<0||r.top>innerHeight)return null;const x=r.left+r.width/2,y=r.top+r.height/2,h=document.elementFromPoint(x,y);return h&&(e.contains(h)||h.contains(e)||h.closest('[data-reg]'))?[x,y]:null},q=l=>{for(const c of l.split('||'))for(const e of document.querySelectorAll(c)){const v=vis(e);if(v)return v}return null};
      const sig=[UI.nMoves,G.logN,UI.hand,G.round,UI.card&&UI.card.kind,UI.card&&UI.card.items&&UI.card.items[0]&&UI.card.items[0].text,(UI.evq||[]).length,G.q&&JSON.stringify(G.q.chosen||0),document.querySelector('#ppop')&&!document.querySelector('#ppop').hidden].join('|');
      const got=[...document.querySelectorAll('button')].find(e=>e.textContent.trim()==='Got it'&&vis(e));if(got)return {to:vis(got),k:'window',sig};
      if(UI.card&&/Tap to go on/.test(UI._clashLine||'')){const g=vis(document.querySelector('#tbturn'));if(g)return {to:g,k:'go on',sig}}
      if(UI.card)return {wait:UI.card.kind,sig};const k=G.q&&viewSeatForQ()!=null&&G.q.kind;if(!k)return {wait:'rival',sig};
      const f=document.querySelector('#finger'),pl=(!f||f.hidden)?null:fingerPlan();if(pl)return {from:pl.from&&[pl.from.x,pl.from.y],to:[pl.to.x,pl.to.y],k,sig};
      const pp=document.querySelector('#ppop'),px=pp&&!pp.hidden&&!pp.querySelector('[data-a=mv]')&&[...pp.querySelectorAll('button')].find(e=>/close/i.test(e.getAttribute('aria-label')||''));if(px&&vis(px))return {to:vis(px),k:'reading window',sig};   // a card opened by a stray tap: a player closes it
      const rec=UI.bf&&UI.bf.rec;return {k,sig,to:(rec&&q('[data-a=mv][data-k="'+rec.k+'"]'))||q('#ppop [data-a=mv]||#act [data-a=mv].pri||#handw .hc.glow||#act [data-a=mv]||#main [data-a=mv]||.tb-loc.glow .tb-ring||.tbx-pan g.rglow rect||#handw .kcb.glow')}});
    if(s.over)break;if(s.sig!==last){last=s.sig;lastT=Date.now()}else if(Date.now()-lastT>12000){say('stuck 12 s at '+(s.k||s.wait));await p.screenshot({path:'/tmp/solo-tap-'+tag+'.png'});require('fs').writeFileSync('/tmp/solo-tap-'+tag+'.json',await p.evaluate(()=>JSON.stringify({save:localStorage.getItem('tb_save'),q:G.q})));console.log('last answer '+JSON.stringify(s));break}
    if(!s.to){await sleep(60);continue}if(!kinds[s.k])kinds[s.k]=0;kinds[s.k]++;
    if(process.env.SHOTS&&/^sol/.test(s.k)&&kinds[s.k]===1)await p.screenshot({path:process.env.SHOTS+tag+'-'+s.k+'.png'});
    if(s.from){await p.touchscreen.tap(...s.from);await sleep(120)}await p.touchscreen.tap(...s.to);taps++;await sleep(150)}
  for(let i=0;i<60;i++){const w=await p.evaluate(()=>({end:!!document.querySelector('.cd-over'),tap:/Tap to go on/.test(UI._clashLine||''),card:UI.card&&UI.card.kind,q:(UI.evq||[]).length}));if(w.end)break;if(w.tap)await p.locator('#tbturn').tap().catch(()=>{});if(i===59)console.log('at the end',JSON.stringify(w));await sleep(500)}
  await sleep(500);const e=await p.evaluate(()=>({over:!!G.over,round:G.round,t:(document.querySelector('.cd-over')||document.body).innerText.replace(/\n+/g,' / ').slice(0,260)}));
  if(!e.over)say('the game did not end (round '+e.round+')');else if(NP==='1'&&!/You beat the Bramble|The Bramble grows over the throne/i.test(e.t))say('no solo end screen: '+e.t);
  if(PARTS&&(await p.evaluate(()=>Object.keys(G.x||{}).concat(G.map?'night':[]).join())).length<3)say('no expansion in this game');
  console.log(tag+' '+PARTS+' '+taps+' touches in '+Math.round((Date.now()-t0)/1000)+' s '+JSON.stringify(kinds)+' | '+e.t.slice(0,150));await ctx.close()}
(async()=>{const b=await PW.chromium.launch({args:['--no-sandbox']});await Promise.all(SIZES.map(s=>run(b,...s).catch(e=>{bad++;console.log('CRASH '+s+' '+e.message.split('\n')[0])})));await b.close();console.log(bad?'solo tap: '+bad+' problems':'solo tap: ok');process.exit(bad?1:0)})();
