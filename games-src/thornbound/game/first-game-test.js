// The staged first game (one extra more per round) to its end, and the extras as switches of a normal game. Animations off, about 15 s.
// node first-game-test.js [url]
const {chromium}=require('playwright'),path=require('path'),assert=require('assert');
(async()=>{const b=await chromium.launch(),p=await b.newPage({viewport:{width:402,height:724},isMobile:true,hasTouch:true});const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto(process.argv[2]||'file://'+path.join(__dirname,'thornbound.html'));await p.waitForFunction(()=>document.documentElement.classList.contains('tb-ready')&&document.querySelector('[data-a=first]'));
// plays a game to its end with my visible moves; returns what each round offered me, what the rival used, the windows
const play=()=>p.evaluate(()=>{ANIM=0;const kinds={},rival={},cards=[],strip={};let n=0;
  const o=aiChoose;aiChoose=function(s,l){const m=o(s,l);if(m&&m.t==='act'&&G.pl[s].ai)(rival[G.round]=rival[G.round]||new Set()).add(actKind(m.a));return m};
  while(!G.over&&n++<900){const g=document.querySelector('#tbgoal');if(g){cards.push(g.innerText);g.querySelector('button').click();continue}
    const s=viewSeatForQ();if(s==null||UI.card){UI.card=null;pump();continue}const L=visibleActs(legal(s)),k=kinds[G.round]=kinds[G.round]||new Set();k.add('q:'+G.q.kind);for(const m of L)if(m.t==='act')k.add(actKind(m.a));
    strip[G.round]=document.querySelector('#cstrip').textContent;const a=advise(s,L);if(!humanMove((L.find(m=>a&&a.m&&m.k===a.m.k)||L.find(m=>m.t!=='done')||L[0]).k))break}
  UI.card=null;UI.evq=[];pump();aiChoose=o;const J=x=>Object.fromEntries(Object.entries(x).map(([r,v])=>[r,[...v]]));return {over:!!G.over,round:G.round,kinds:J(kinds),rival:J(rival),cards,strip,first:localStorage.tb_first}});
const none=(list,bad,msg)=>{for(const k of bad)assert(!(list||[]).includes(k),msg+': '+k)};
await p.locator('[data-a=first]').tap();const R=await play();
assert(R.over,'the first game ends (round '+R.round+')');assert.equal(R.cards.length,5,'one window per round');
const C=['cmd'],A=['lore','govern','council','q:siteBuy','q:castle','q:wilderness'],T=['tactic','favour','q:edict'];
none(R.kinds[1],[...C,...A,...T],'round 1');none(R.rival[1],[...C,...A.slice(0,3),...T],'rival round 1');none(R.kinds[2],[...A,...T],'round 2');none(R.rival[2],[...A.slice(0,3),...T],'rival round 2');none(R.kinds[3],T,'round 3');none(R.rival[3],T,'rival round 3');
assert(!/Councils|Tactics/.test(R.strip[1]),'nothing of the extras on the table in round 1');assert(/Councils/.test(R.strip[3])&&/Tactics/.test(R.strip[4]),'they come later');
assert(/Card tricks/.test(R.cards[1])&&/Autumn/.test(R.cards[2])&&/Tactics/.test(R.cards[3]),'each window names the new thing');assert.equal(R.first,'done');
const sw=()=>p.evaluate(()=>{UI.card=null;showStart();UI.sv='setup';renderStart();return [...document.querySelectorAll('[data-a=ex]')].map(b=>b.dataset.v+(b.classList.contains('on')?1:0)).join()});
assert.equal(await sw(),'cmd1,autumn1,tactic1','after the first game everything is on');for(const v of ['cmd','autumn','tactic'])await p.locator('[data-a=ex][data-v='+v+']').tap();assert.equal(await sw(),'cmd0,autumn0,tactic0');
await p.locator('[data-start=go]').tap();const Q=await play();assert(Q.over);for(const r in Q.kinds){none(Q.kinds[r],[...C,...A,...T],'switched off, round '+r);none(Q.rival[r],[...C,...A.slice(0,3),...T],'switched off for the rival, round '+r)}
await p.evaluate(()=>{showStart();tutStart();GXST.close();showStart()});assert(!/Done/.test(await p.evaluate(()=>document.querySelector('#start').innerText+[...document.querySelectorAll('#start .gxt-menu')].map(e=>e.textContent).join())),'opening the lesson list does not say Done');
assert.deepEqual(errs,[]);console.log('first-game: ok');await b.close()})().catch(e=>{console.error(e.message);process.exit(1)});
