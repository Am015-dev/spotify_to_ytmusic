// The solo page in the built game: one player against the Bramble, played to the end through the UI path (humanMove).
//   node solo-page-test.js        Exit code 1 on any failure. Last line 'solo page: ok'.
// Checks: no page error, G.over, the rival chip shows 'Bramble'. Under 60 s.
const PW=(()=>{try{return require('playwright')}catch(e){return require('/opt/node-tools/node_modules/playwright')}})();
const fs=require('fs');const html=fs.readFileSync(__dirname+'/thornbound.html');
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const fails=[];const check=(ok,t)=>{if(!ok)fails.push(t)};
(async()=>{const t0=Date.now();const b=await PW.chromium.launch({args:['--no-sandbox']});
  const ctx=await b.newContext({viewport:{width:402,height:724},deviceScaleFactor:1,isMobile:true,hasTouch:true});
  await ctx.route('**/*',r=>new URL(r.request().url()).host==='gns.test'?r.fulfill({status:200,contentType:'text/html',body:html}):r.abort());
  const p=await ctx.newPage();p.on('pageerror',e=>fails.push('PAGE ERROR '+e.message));
  await p.goto('https://gns.test/?phone=1');await sleep(900);
  await p.evaluate(()=>{try{localStorage.clear()}catch(e){}
    ANIM=0;newGame('me',{np:1,faction:'clans',length:'standard',seed:7});
    UI.speed=8});
  let moves=0,last='',stuck=0;
  while(Date.now()-t0<55000){
    const s=await p.evaluate(()=>{if(!G||G.over)return {over:!!(G&&G.over)};const me=viewSeat();const mv=me>=0&&G.q&&G.q.seats.includes(me)?legal(me):[];
      if(!mv.length)return {over:false,wait:true,sig:G.logN+':'+(G.q?G.q.kind:'')};
      const pick=suggest(me)||mv[0];return {over:false,k:pick.k,sig:G.logN+':'+G.q.kind+':'+mv.length}});
    if(s.over)break;
    if(s.wait){if(s.sig===last){stuck++}else{last=s.sig;stuck=0}if(stuck>200){fails.push('stuck at '+s.sig);break}await sleep(50);continue}
    const ok=await p.evaluate(k=>humanMove(k),s.k);
    if(!ok){fails.push('move rejected: '+s.k);break}
    moves++;await sleep(10)}
  const fin=await p.evaluate(()=>({over:!!(G&&G.over),rivals:(document.querySelector('#rivals')||{}).innerText||'',names:G?G.pl.map(x=>x.name):[]}));
  check(fin.over,'game did not end (moves '+moves+')');
  check(/Bramble/.test(fin.rivals),'rival chip has no Bramble: '+JSON.stringify(fin.rivals.slice(0,80)));
  await b.close();
  const secs=((Date.now()-t0)/1000).toFixed(1);
  if(fails.length){console.log('FAIL '+fails.slice(0,10).join(' | '));console.log('solo page: fail after '+moves+' moves in '+secs+' s');process.exit(1)}
  check(Date.now()-t0<60000,'over 60 s');
  console.log('moves '+moves+' in '+secs+' s, players '+fin.names.join(', '));
  console.log('solo page: ok');process.exit(0)})().catch(e=>{console.log('CRASH '+e.message);console.log('solo page: fail');process.exit(1)});
