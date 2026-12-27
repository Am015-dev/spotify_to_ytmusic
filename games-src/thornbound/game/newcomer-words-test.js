// The newcomer's faults of 27 Dec that were wrong words, wrong advice or a wrong forecast on the screen. node newcomer-words-test.js
const {chromium}=require('playwright'),path=require('path'),assert=require('assert');
(async()=>{const b=await chromium.launch(),p=await b.newPage({viewport:{width:402,height:724},isMobile:true,hasTouch:true});const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('file://'+path.join(__dirname,'thornbound.html'));await p.waitForFunction(()=>document.documentElement.classList.contains('tb-ready'));
const r=await p.evaluate(()=>{ANIM=0;
  const base=JSON.stringify(TB.KC||TB.DATA.KC)+JSON.stringify(TB.X1.KC||[]);
  localStorage.clear();const fresh={x:xWant().length};
  newGame('me',{np:3,faction:'clans',levels:['easy','easy','easy'],extras:['cmd','autumn','tactic']});UI.card=null;
  const A=sideName(1),B=sideName(2),it=(t,m,s)=>({text:t,m,s:s==null?1:s});
  const caps=[capWhole(it(G.pl[1].name+' and '+G.pl[2].name+' are allied until the next Long Table.')),capWhole(it(G.pl[1].name+' and '+G.pl[2].name+' close a trade.')),
    capWhole(it(G.pl[1].name+' places an Ally face-down next to North Reach.')),capWhole(it('Order Track chosen by '+G.pl[1].name+' (Crier\u2019s Bell): You, '+G.pl[1].name+'.')),
    capWhole(it(G.pl[1].name+' uses the Tactic Salt Levy. Their Supporters give 2 Strength each.',{k:'tac',s:1,id:'nob_t1'}))];
  G.x=G.x||{};G.x.al=[[1,2]];const line=clashLine({winner:-1,r:2,parts:[0,1,2],tot:{0:5,1:17,2:17}}),win=clashLine({winner:1,r:2,parts:[0,1,2],tot:{0:5,1:17,2:17}});delete G.x.al;
  const cards=Object.values(TB.DATA.SITE).flat().concat(TB.DATA.BASIC);
  return {fresh,caps,line,win,A,B,bold:(base.match(/Bold:/g)||[]).length,oss:TBSTORY.ask.ossuary,supp:TBSTORY.ask.menuSpring(),road:TBSTORY.ask.bidRes,
    words:PLACE_WORDS.length,why:elimWhyLine({elims:[{k:'elim',ids:[105],by:[105],why:'drawback',t:'when an opposing Follower joins'}]}),gone:capWhole(it(G.pl[1].name+'\u2019s Salt Ballista goes to the Discard Pile.')),
    flip:(()=>{const l0=G.logN;G.clash={r:2,cards:{}};G.pl[0].supp.r[2]=2;G.log.push({i:++G.logN,r:1,s:0,t:'You reveals Reed Heir (7).'},{i:++G.logN,r:1,s:1,t:G.pl[1].name+' reveals Salt Heir (5).'});const f=flipItem(l0);G.clash=null;G.pl[0].supp.r[2]=0;return f.text})(),say:(()=>{G.round=1;UI.cfg.first=1;UI.cfg.known=0;const id=G.pl[0].hand.concat(G.pl[0].deck).find(i=>i%100===0)||G.pl[0].hand[0];return cardSay(id)})()}});
assert.equal(r.fresh.x,0,'a newcomer starts with the base box');
assert.deepEqual(r.caps,[r.A+' and '+r.B+' are now allies.',r.A+' and '+r.B+' make a trade.','Hides an Ally at North Reach.','Turn order changed: you go first.','Salt Levy: their Supporters give 2 and stay.']);
assert.equal(r.line,r.A+' and '+r.B+' win together with 17.');assert.equal(r.win,r.A+' wins South Weald, 17 to 5.');
assert.equal(r.gone,r.A+'\u2019s Salt Ballista leaves for the Discard Pile.');assert.equal(r.flip,'South Weald: you 9 (7 and 2 from Supporters), '+r.A+' 5.');
assert(/leaves: a rival Follower is there\.$/.test(r.why),r.why);
assert.equal(r.bold,0,'no note about print on a card');assert(/Throw away hand cards/.test(r.oss));assert(/then is lost/.test(r.supp));assert(/bid card stays under it/.test(r.road));
assert(!/comes back to your hand/.test(r.say),'round 1 of the first game promises no Autumn power: '+r.say);
assert.deepEqual(errs,[]);console.log('newcomer-words: ok');await b.close()})().catch(e=>{console.error(e.message);process.exit(1)});
