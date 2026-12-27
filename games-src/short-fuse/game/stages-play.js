// stages-play.js: plays the first game from the title to the full game by real taps. node stages-play.js 402x724|1366x768 [query] [outdir]
const {chromium}=require('playwright'),http=require('http'),fs=require('fs'),path=require('path');
const [W,H]=(process.argv[2]||'402x724').split('x').map(Number),Q=process.argv[3]||'',OUT=process.argv[4]||path.join(__dirname,'shots');fs.mkdirSync(OUT,{recursive:true});
const root=path.join(__dirname,'../../../games/short-fuse'),T={'.js':'text/javascript','.webp':'image/webp','.html':'text/html','.png':'image/png'};
const srv=http.createServer((q,r)=>{const u=decodeURIComponent(q.url.split('?')[0]),f=u==='/'?path.join(__dirname,'shortfuse.html'):path.join(root,u);fs.readFile(f,(e,d)=>{r.writeHead(e?404:200,{'content-type':T[path.extname(f)]||'application/octet-stream'});r.end(e?'':d)})});
const sleep=ms=>new Promise(r=>setTimeout(r,ms)),errs=[],bad=[],lines=[];
(async()=>{await new Promise(r=>srv.listen(0,r));const b=await chromium.launch(fs.existsSync('/opt/pw-browsers/chromium')?{executablePath:'/opt/pw-browsers/chromium'}:{}),phone=W<700,c=await b.newContext({viewport:{width:W,height:H},hasTouch:phone,isMobile:phone}),p=await c.newPage();
  p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(m.type()==='error'&&!/Failed to load|404/.test(m.text()))errs.push(m.text())});
  const url='http://localhost:'+srv.address().port+'/'+Q;await p.goto(url);await p.waitForSelector('#start [data-a=first]');await sleep(1200);
  let n=0;const shot=async t=>{await p.screenshot({path:`${OUT}/${String(++n).padStart(2,'0')}-${t}.png`})};
  const tap=async sel=>{const r=await p.evaluate(s=>{const e=document.querySelector(s);if(!e)return null;e.scrollIntoView({block:'nearest'});const r=e.getBoundingClientRect(),x=r.left+r.width/2,y=r.top+r.height/2,h=document.elementFromPoint(x,y);return {x,y,ok:!!h&&(h===e||e.contains(h)||h.contains(e))}},sel);
    if(!r)return false;if(!r.ok)bad.push('covered: '+sel);phone?await p.touchscreen.tap(r.x,r.y):await p.mouse.click(r.x,r.y);await sleep(180);return true};
  await shot('title');await tap('#start [data-a=first]');await p.evaluate(()=>{UI.speed=5});
  const t0=Date.now();let seen=new Set(),cards=[],moves=0,undone=0,reloaded=0,won=0;
  while(Date.now()-t0<100000){
    const s=await p.evaluate(()=>{const c=document.querySelector('#fgcard'),V=UI.V;if(c)return {card:c.querySelector('h2').textContent,over:c.firstElementChild.scrollHeight>innerHeight-10};if(!G)return {};if(!UI.first)return {full:G.mission};
      const mine=!FG.ended()&&Date.now()>=TBL.sayT&&!G.over&&decider()===0&&UI.V&&(UI.V.legal||UI.V.q);if(!mine)return {};const r=document.querySelector('.fgring'),say=document.querySelector('#say');const o={line:FG.now?FG.now.t:'',say:say.textContent,cut:say.scrollHeight>say.clientHeight+3,stage:UI.first.stage,ring:!!r,bads:document.querySelectorAll('.fgbad').length,sel:!!UI.sel,want:FG.now?FG.now.us.length+(FG.now.el?1:0):0,logN:G.logN};
      if(r&&r.closest('.chip,.mk'))o.tapRing=0;else o.tapRing=o.ring;const uSel=u=>`#tb .tile[data-u="${u}"]`;
      if(V.q)o.go=V.q.opts[0].d.u!=null?uSel(V.q.opts[0].d.u):'[data-chip]';
      else if(UI.sel&&UI.sel.mode==='choose')o.go='#tb .chip.go';
      else if(UI.sel){const t=UI.sel.tg[0],vs=dualVals(UI.sel).sort((a,b)=>factOdds(V,t.st,t.k,b).p-factOdds(V,t.st,t.k,a).p);o.go=uSel(V.stands.filter(q=>q.mine).flatMap(q=>q.slots).find(x=>!x.cut&&x.v===vs[0]).u)}
      else if(V.legal.solo.length)o.go=uSel(V.stands.filter(q=>q.mine).flatMap(q=>q.slots).find(x=>!x.cut&&x.v===V.legal.solo[0].v).u);
      else{const m=factPick(V);o.go=uSel(G.st[m.st].w[m.ks[0]].u);o.seat=ownerOf(m.st)}return o});
    if(s.full){won=s.full;await sleep(1500);await shot('full-game');break}
    if(s.card){if(s.over)bad.push('card too tall: '+s.card);cards.push(s.card);await sleep(520);await shot('card');
      if(/^Stage 3/.test(s.card)&&!reloaded){reloaded=1;await p.reload();await p.waitForSelector('#start [data-a=first]');await sleep(900);const t=await p.textContent('#start [data-a=first]');if(!/stage 3/.test(t))bad.push('no resume: '+t);await shot('title-resume');await tap('#start [data-a=first]');await p.evaluate(()=>{UI.speed=5});await sleep(300);continue}
      await tap('#fgcard .go');continue}
    if(!s.card){const m=await p.evaluate(()=>{const e=[...document.querySelectorAll('.gx-bar button:not([hidden])')].pop().getBoundingClientRect();const j=document.querySelector('#jobchip'),t=[...document.querySelectorAll('.gx-bar .gx-ibtn')].find(x=>x.offsetWidth).getBoundingClientRect();return e.right>innerWidth+1||j.scrollWidth>j.clientWidth+1||j.getBoundingClientRect().right>t.left+1});if(m)bad.push('top bar does not fit')}
    if(!s.go){await sleep(80);continue}
    if(s.line&&!seen.has(s.line)){seen.add(s.line);const w=s.line.split(/\s+/).length;lines.push(`S${s.stage} (${w}) ${s.line}`);if(s.cut)bad.push('line cut: '+s.line);if(s.want&&!s.ring&&!s.bads&&!/Twin/.test(s.line)){await sleep(500);if(!await p.$('.fgring,.fgbad'))bad.push('no ring: '+s.line)}await shot('s'+s.stage)}
    if(s.stage===2&&!undone&&s.logN&&await p.$('.fgundo')&&!s.sel){undone=1;const a=await p.evaluate(()=>G.logN);await tap('.fgundo');const z=await p.evaluate(()=>G.logN);if(!(z<a))bad.push('undo did nothing');continue}
    if(s.seat&&await p.$(`#crew.zm .sg.cmp[data-seat="${s.seat}"]`)&&!s.tapRing){await tap(`#crew.zm .sg.cmp[data-seat="${s.seat}"]`);continue}
    if(s.tapRing)await tap('.fgring');else await tap(s.go);moves++}
  console.log([`${W}x${H}${Q}`,`cards: ${cards.join(' > ')}`,`taps ${moves}, ${Math.round((Date.now()-t0)/1000)} s, look3d ${await p.evaluate(()=>document.documentElement.className.includes('look3d'))}`,...lines,'errors: '+(errs.join(' | ')||'none'),'faults: '+([...new Set(bad)].join(' | ')||'none'),(won===4&&!errs.length&&!bad.length?'PASS':'FAIL')+' ended in job '+won].join('\n'));
  await b.close();srv.close();process.exit(won===4&&!errs.length&&!bad.length?0:1)})();
