// Online battles over real WebRTC and a local relay: node net-test.js [duel,three,teams]   (needs nebula.html: python3 build.py; PW = path of playwright when the local one has no browser)
// Every page sends only its own choices. Checked: secret dials (rival's and partner's) never arrive, nobody decides for a partner's ship, a partner who leaves is covered and gets the ships back, all pages see the same end.
const {chromium}=require(process.env.PW||'playwright'),fs=require('fs'),path=require('path'),{spawn}=require('child_process');
const html=fs.readFileSync(path.join(__dirname,'nebula.html')),MODES=(process.argv[2]||'duel,three,teams').split(','),sleep=ms=>new Promise(r=>setTimeout(r,ms));const srv=require('http').createServer((q,r)=>{r.writeHead(q.url==='/'?200:404,{'content-type':'text/html; charset=utf-8'});r.end(q.url==='/'?html:'')});let bad=0;// a local page: browsers stop a public page from talking to the relay on this machine
const until=async(p,f,ms,a)=>{const t=Date.now();while(Date.now()-t<ms){if(await p.evaluate(f,a).catch(()=>false))return true;await sleep(100)}return false};
async function run(B,mode,port){const n={duel:2,three:3,teams:4}[mode],errs=[],ok=(c,t)=>{if(!c){bad++;console.log(`FAIL ${mode}: ${t}`)}};
  const page=async(uid,code)=>{const c=await B.newContext({viewport:{width:900,height:700},reducedMotion:'reduce'});await c.addInitScript(([port,uid])=>{window.NETROOM_RELAYS=['ws://127.0.0.1:'+port];window.NETROOM_ICE=[];localStorage.setItem('na_tour','1');localStorage.setItem('gns-uid',uid)},[port,uid]);
    const p=await c.newPage();p.on('pageerror',e=>errs.push(uid+' '+e.message));await p.goto('http://127.0.0.1:'+srv.address().port+'/',{waitUntil:'domcontentloaded'});
    await until(p,()=>typeof NET!=='undefined'&&NET.ready&&!!NET.lobby,20000);
    await p.evaluate(({uid,code})=>{ANIM=0;AIDELAY=0;window.leak=0;const o=applyNet;applyNet=x=>{if(x&&x.g){const c=x.g.players.map((p,k)=>[p.peer,k,0]).concat((x.g.mates||[]).map(p=>[p.peer,p.side,1])).find(a=>a[0]===NET.peer)||[0,-1,0],T=x.g.seats&&x.g.seats[c[1]]>1;for(const s of x.g.ships)if(typeof s.dial==='number'&&s.revR!==x.g.round&&s.alive&&(s.side!==c[1]||T&&(s.own||0)!==c[2]))window.leak++}return o(x)};
      NET.myName=uid;netJoin(code?'client':'host',code||'team42')},{uid,code});p.uid=uid;p.ctx=c;return p};
  // one choice of this page: every dial of its own ships, or a random legal move
  const step=()=>{if(!G||G.winner||NET.inLobby)return 0;if(isClient()&&window.la===NET.applied&&Date.now()-window.lt<1500)return 0;const sent=()=>{window.la=NET.applied;window.lt=Date.now();return 1};
    const ps=planSide();if(ps>=0){const d={};planShips(ps).forEach(s=>{d[s.id]=suggestDial(s)});uiAct({act:'dials',dials:d});return sent()}
    if(!humanTurn())return 0;const l=validMoves(NET.mySide);if(!l.length)return 0;const w=l.find(m=>m.act==='fire'&&m.w!=='skip')||l[Math.floor(Math.random()*l.length)];uiAct(w.act==='action'?Object.assign({act:'action',a2:w.a},w.arg!=null?{arg:w.arg}:{}):w);return sent()};
  const P=[await page('Ada')];await until(P[0],()=>NET.on&&NET.peer,10000);for(const u of ['Ben','Cleo','Dan'].slice(0,n-1)){P.push(await page(u,'team42'));ok(await until(P[0],k=>NET.peers.length===k,15000,P.length),u+' is in the room')}
  await P[0].evaluate(()=>{UI.size='sk60';render()});if(n>2)ok(await P[0].evaluate(()=>/Teams/.test(document.querySelector('.lobby').textContent)),'the lobby offers teams');
  await P[0].evaluate(()=>{const b=document.querySelector('[data-a="netstart"]');b.click()});
  const want=[[0,0],[1,0],[0,1],[1,1]];for(let i=0;i<n;i++)ok(await until(P[i],([s,o])=>!!G&&!NET.inLobby&&NET.mySide===s&&(NET.myOwn||0)===o,20000,want[i]),P[i].uid+' has the right seat');
  // a partner's message for somebody else's ships is refused
  let refused=n<4;const t0=Date.now();let left=n<4?9:0,at=0,k=0,steps=0;
  while(Date.now()-t0<100000){const h=await P[0].evaluate(()=>({w:G.winner,r:G.round,ph:G.phase,own:G.ships.map(s=>[s.side,s.own||0])}));if(h.w)break;
    if(!refused&&h.ph==='plan'&&h.r>0){const r0=await P[0].evaluate(()=>NET.rej);await P[2].evaluate(()=>{const s=G.ships.find(s=>s.side===0&&s.own===0);if(s)netSend({act:'dials',dials:{[s.id]:0}})});await sleep(700);refused=true;const r=await P[0].evaluate(()=>NET.rej);ok(r>r0,'dials for the partner\'s ship are refused')}
    if(left===0&&h.r>=2){await P[3].ctx.close();left=1;ok(await until(P[0],()=>G.mates[1].away&&G.players[1].human&&G.ships.filter(s=>s.side===1).every(s=>(s.own||0)===0),20000),'the partner covers for a pilot who left');at=h.r}
    if(left===1&&h.r>=at){P[3]=await page('Dan','team42');left=2;ok(await until(P[3],()=>!!G&&NET.mySide===1&&NET.myOwn===1,30000),'the pilot is back in the seat')}
    const did=await Promise.all(P.map(p=>p.evaluate(step).catch(e=>{errs.push(p.uid+' step '+e.message.slice(0,160));return 0})));steps+=did.reduce((a,b)=>a+b,0);await sleep(40)}
  await sleep(3600);const end=p=>p.evaluate(()=>[G.winner,G.round,G.ships.map(s=>[s.alive,s.sh,Math.round(s.x)])]).catch(()=>null),E=await Promise.all(P.map(end));
  ok(E[0]&&E[0][0],'the battle ends');ok(E.every(e=>JSON.stringify(e)===JSON.stringify(E[0])),'all pages see the same end');const L=await Promise.all(P.map(p=>p.evaluate(()=>window.leak)));ok(!L.some(Boolean),'secret dials leaked '+L);ok(!errs.length,'page errors '+errs.slice(0,3).join(' | '));
  const f=await P[0].evaluate(()=>[G.fired&&G.fired['ask:edge']?'edge asked':'',NET.why.slice(0,3)]);console.log(`${mode}: won by ${E[0]&&E[0][0]}, round ${E[0]&&E[0][1]}, ${steps} choices, ${Math.round((Date.now()-t0)/1000)} s, ${f[0]} ${f[1].join(' / ')}`);for(const p of P)await p.ctx.close()}
srv.listen(0,async()=>{const exe=!fs.existsSync(chromium.executablePath())&&fs.existsSync('/opt/pw-browsers/chromium')?'/opt/pw-browsers/chromium':undefined;const B=await chromium.launch({executablePath:exe,args:['--no-proxy-server','--disable-3d-apis','--no-sandbox']});
  await Promise.all(MODES.map(async(m,i)=>{const port=17810+i,relay=spawn('node',[path.join(__dirname,'../net/relay.js'),''+port]);await sleep(500);try{await run(B,m,port)}catch(e){bad++;console.log('FAIL '+m+' '+e.message.split('\n')[0])}relay.kill()}));
  await B.close();console.log(bad?`net-test: ${bad} FAILED`:'net-test: all good');process.exit(bad?1:0)});
