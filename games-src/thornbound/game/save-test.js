// Saved games: an old save (game/old-save.json, made with the page from before solo and the expansion) and saves of the new kinds come back
// after a reload with nothing lost, and play on to the end.   node save-test.js     node save-test.js make <old page.html>  makes the old save again
const PW=(()=>{try{return require('/opt/node-tools/node_modules/playwright')}catch(e){return require('playwright')}})(),fs=require('fs');
const OLD=__dirname+'/old-save.json',make=process.argv[2]==='make',html=fs.readFileSync(make?process.argv[3]:__dirname+'/thornbound.html');let bad=0;
const sleep=ms=>new Promise(r=>setTimeout(r,ms)),ok=(c,m)=>{console.log((c?'ok   ':'BAD  ')+m);if(!c)bad++};
(async()=>{const b=await PW.chromium.launch({args:['--no-sandbox']});
  const open=async(set)=>{const c=await b.newContext({viewport:{width:402,height:724}});await c.route('**/*',r=>new URL(r.request().url()).host==='gns.test'?r.fulfill({status:200,contentType:'text/html',body:html}):r.abort());
    const p=await c.newPage();p.errs=[];p.on('pageerror',e=>p.errs.push(e.message));await p.goto('https://gns.test/?phone=1');await sleep(800);
    await p.evaluate(s=>{localStorage.setItem('tb_played','1');for(const k in s)localStorage.setItem(k,s[k])},set);await p.reload();await sleep(800);return p};
  // n moves of the normal computer for every seat, then the page saves
  const play=(p,n)=>p.evaluate(n=>{let i=0;while(i<n&&!G.over){const m=TB.AI.choose(G,TB.pending(G).seats[0],'normal'),r=TB.apply(G,m);if(!r.ok)throw Error('refused '+r.err);i++}saveGame();return {n:i,over:!!G.over,round:G.round,save:localStorage.getItem('tb_save')}},n);
  const start=async(p,np)=>{for(const s of ['[data-a=play]','[data-a=np][data-v="'+np+'"]','[data-a=start][data-start=go]']){await p.locator(s+':visible').first().click();await sleep(250)}};
  const back=async(name,save)=>{const p=await open({tb_save:save});await p.locator('[data-a=cont]:visible').first().click();
    const same=await p.evaluate(s=>{const a=JSON.parse(s).G;return a.round===G.round&&JSON.stringify(a.pl.map(x=>[x.inf,x.lore]))===JSON.stringify(G.pl.map(x=>[x.inf,x.lore]))&&Object.keys(a).every(k=>k in G)},save);
    ok(same,name+': comes back with the same Round, Influence and Lore');const e=await play(p,3000);ok(e.over&&!p.errs.length,name+': plays on to the end'+(p.errs.length?' '+p.errs[0]:''));await p.context().close()};
  if(make){const p=await open({});await start(p,'2');const s=await play(p,60);fs.writeFileSync(OLD,s.save);console.log('old save: Round '+s.round+', '+s.save.length+' bytes');return b.close()}
  const old=fs.readFileSync(OLD,'utf8'),og=JSON.parse(old).G;ok(!og.over&&!('sim' in og)&&!('x' in og)&&!('map' in og),'the old save knows nothing of solo and the expansion');
  await back('old save',old);
  for(const [name,np,x,n] of [['solo','1','',40],['all parts, 3 players','3','night,strange,ferry,beasts,market,light,table',90],['all parts against the Bramble','1','night,strange,ferry,beasts,market,light',60]]){
    const p=await open({tb_x1:x});await start(p,np);const s=await play(p,n);ok(!s.over,name+': saved in Round '+s.round);await p.context().close();await back(name,s.save)}
  await b.close();console.log(bad?'save test: '+bad+' problems':'save test: ok');process.exit(bad?1:0)})();
