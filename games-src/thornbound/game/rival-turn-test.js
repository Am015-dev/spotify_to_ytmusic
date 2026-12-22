// The rival's turn without a forced tap (playbook 4.5), at real speed on the owner's phone: round 1 plays through with my moves only, every rival
// line rests, his marks and "Show again" are there on my turn, the replay leaves the game untouched. About 60 s. node rival-turn-test.js [url]
const {chromium}=require('playwright'),path=require('path'),assert=require('assert');
(async()=>{const b=await chromium.launch(),p=await b.newPage({viewport:{width:402,height:724},isMobile:true,hasTouch:true});const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto((process.argv[2]||'file://'+path.join(__dirname,'thornbound.html'))+'?dev=1');await p.waitForFunction(()=>typeof newGame==='function'&&document.documentElement.classList.contains('tb-ready'));
await p.evaluate(()=>{localStorage.removeItem('tb_pace');newGame('me',{np:2,seed:23,length:'short',faction:'clans',levels:['normal','easy']});
  const R=window.__R={lines:[],box:new Set(),marks:0};let last=null;setInterval(()=>{if(!G||UI.replay)return;const c=UI.card,t=performance.now();const rv=c&&c.kind==='news'&&c.items[0].s!==vs()&&c.items[0].s!=null;
    if(rv){if(!last||last.id!==c.id){last={id:c.id,t:document.querySelector('#tbturn .tbt-line').textContent,a:t,b:t};R.lines.push(last)}last.b=t}
    R.marks=Math.max(R.marks,document.querySelectorAll('.tb-mark').length);const q=document.querySelector('#board').getBoundingClientRect();if(!document.querySelector('#tbgoal'))R.box.add([q.x,q.y,q.width,q.height].map(Math.round).join())},50)});
await p.locator('#tbgoal button').tap();
let again=0,t0=Date.now();
while(Date.now()-t0<100000){await p.waitForFunction(()=>G.round>1||viewSeatForQ()!=null&&!UI.card,null,{timeout:20000});await p.waitForTimeout(120);
  if(await p.evaluate(()=>G.round>1))break;
  if(!again&&await p.locator('[data-tbagain]').count()){const a=await p.evaluate(()=>JSON.stringify(G));await p.locator('[data-tbagain]').tap();assert(await p.evaluate(()=>!!UI.replay),'replay runs');
    await p.waitForFunction(()=>!UI.replay,null,{timeout:15000});assert.equal(await p.evaluate(()=>JSON.stringify(G)),a,'the replay changes nothing');again++}
  await p.evaluate(()=>{const s=viewSeatForQ(),L=legal(s),a=advise(s,L);humanMove((a&&a.m||L[0]).k)})}
const R=await p.evaluate(()=>({lines:__R.lines,box:[...__R.box],marks:__R.marks,round:G.round,hint:document.body.innerText.includes('Tap to go on')}));
for(const l of R.lines)console.log(Math.round(l.b-l.a)+' ms',l.t);
assert.equal(R.round,2,'round 2 without a forced tap');assert(R.lines.length>=3,'rival lines are told');for(const l of R.lines)assert(l.b-l.a>=1450,'rests: '+l.t);
assert(R.lines.every(l=>!/bidding card|discards/.test(l.t)),'no housekeeping');assert(R.marks>=2,'marks');assert.equal(again,1,'Show again');assert.equal(R.box.length,1,'the board keeps its size '+R.box.join(' / '));assert(!R.hint);assert.deepEqual(errs,[]);
console.log('rival-turn: ok');await b.close()})().catch(e=>{console.error(e.message);process.exit(1)});
