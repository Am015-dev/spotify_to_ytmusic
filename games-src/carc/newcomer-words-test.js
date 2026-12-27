// Words named in proof/newcomer/REPORT.md, faults 2-4, 10-16, 20. Run after a build: python3 game/src/build.py && node newcomer-words-test.js
const {chromium}=require('playwright'),path=require('path'),gx=require('../scripts/gx-serve.js');
(async()=>{const URL=await gx.url('rampart-and-vine',{file:path.join(__dirname,'game/rampart.html')});
const b=await chromium.launch({executablePath:'/opt/pw-browsers/chromium',args:['--no-sandbox']}),p=await b.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));await p.goto(URL);await p.waitForFunction(()=>typeof beginGame==='function');
const R=await p.evaluate(()=>{beginGame({np:2,seats:['human','ai'],lv:['normal','normal'],ex:{},seed:3});const said=[];window.showCap=(s,t)=>said.push(t);window.beat=(ms,f)=>{};
  const say=(f)=>{said.length=0;showSteps([f],null).forEach(x=>x(()=>{}));return said[0]},you=who(0),r=who(1),o={};
  G.toll={at:[0,0],rate:[1,1]};G.arc={};
  const ai=m=>{said.length=0;showAI(m,1);return said[0]||''};
  o.toll=[ai({act:'toll'}),`${r} puts a toll house.`];
  o.swapAsk=[ai({act:'arc',do:'swap',p2:0}),`${r} asks you for a swap.`];
  o.swapYes=[say({t:'arc',x:{p:0,q:1,yes:1}}),`${r} agrees to the swap.`];
  o.swapNo=[say({t:'arc',x:{p:1,q:0,yes:0}}),`${you} refuse the swap and give up a follower.`];
  o.wheelYou=[say({t:'crown',x:{p:0,i:0,k:'f'}}),'You put a follower on luck.'];
  o.wheelRival=[say({t:'crown',x:{p:1,i:1,k:'f'}}),`${r} puts a follower on tax.`];
  o.crown=[say({t:'crown',x:{p:0,k:'crown'}}),'You take the crown.'];
  const cap=(extra,pts,more)=>scoreCap(Object.assign({r:-1,pts,win:[0],extra},more),false);
  o.tollPay=[cap('toll',3,{tn:1,n:0}),'You +3: toll, 1 group of travellers'];
  o.village=[cap('vil',-2),'You −2: a village'];
  o.books=[cap('books',4),'You +4: books'];o.mint=[cap('mint',6),'You +6: the mint'];o.wagon=[cap('wagon',5),'You +5: wagons'];
  return o});
// faults 10-15, 18, 20: a real game state for each, then the words and pictures on the screen
Object.assign(R,await p.evaluate(async()=>{delete window.showCap;const o={},wait=ms=>new Promise(r=>setTimeout(r,ms)),has=(t,w)=>[!!String(t).includes(w)||String(t).slice(0,200),true];
  const to=(ex,cond)=>{for(let seed=1;seed<60;seed++){AIDELAY=1e9;beginGame({np:2,seats:['human','ai'],lv:['normal','normal'],ex,seed});UI.sim=1;for(let i=0;i<250&&!G.over&&!cond();i++){const s=sideToAct();performMove(aiMove(s),s)}
    if(cond()){UI.sim=0;UI.fxSeen=UI.fx.length;stopShow();UI.stepKey='';UI.cap=null;UI.capQ=[];UI.capCur=0;render();return true}}return false};
  const spots=()=>[...document.querySelectorAll('#ov .fglow')];
  to({cp:1},()=>G.step==='capin'&&G.cur.p===0);await wait(300);
  o.capital=has(spots().map(e=>e.textContent).join(),'Castle: towns');o.capitalFigure=[spots().every(e=>!e.innerHTML.includes('#2f3a6a')&&!!e.querySelector('.pc')),true];
  to({mp:1,map:2,vil:2},()=>G.step==='place'&&G.cur.p===0&&UI.legal&&validMoves(0).some(m=>m.act==='place'&&m.r===0&&vilAt(key(m.x,m.y))));await wait(900);
  o.village=has((document.querySelector('#world .vilsq')||{}).textContent,'Village −2');
  GXR.open();o.thisRule=has(window.RV_PAGES&&JSON.stringify((GXR.open('villages'),document.body.textContent)),'This game: 2 points');o.coast=has(JSON.stringify(RV_PAGES),'Coast to Coast (both joined)');document.querySelector('#modal').innerHTML='';
  to({wf:1},()=>G.step==='fig'&&G.cur.p===0&&validMoves(0).some(m=>m.act==='crown'));crownTap();await wait(300);
  o.crownSpace=[!!document.querySelector('.wheel-svg .crw'),true];o.crownWords=has(document.querySelector('#status').textContent,'A crown space pays 3');o.crownSpot=has(spots().map(e=>e.textContent).join(),'Crown ');
  to({px:1},()=>G.step==='arc'&&G.cur.p===0);await wait(300);o.arcade=has(document.querySelector('#status').textContent,'open towns count as finished');
  o.swapLabel=has(spots().map(e=>e.getAttribute('aria-label')).join(),'Swap him: your ');
  showStart();showMore();const tap=k=>document.querySelector(`.xprow[data-x="${k}"]`).click();if(!UI.setup.cp)tap('cp');tap('mp');o.oneStart=has(document.querySelector('.xnote')&&document.querySelector('.xnote').textContent,'The walled capital is off');
  return o}));
let bad=errs.length;errs.forEach(e=>console.log('FAIL page error',e));for(const [k,[got,want]] of Object.entries(R))if(got!==want){bad++;console.log('FAIL',k,JSON.stringify(got),'want',JSON.stringify(want))}
console.log(bad?'newcomer-words-test FAILED '+bad:'newcomer-words-test: ok');await b.close();process.exit(bad?1:0)})();
