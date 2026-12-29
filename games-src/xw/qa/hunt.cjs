// HUNT (29 Dec): what is broken, by numbers, on the built page.   python3 build.py && node qa/hunt.cjs [part,part]   (parts in parallel, under a minute)
// Staged: resume, over, words, story, frame. Then a robot that taps at random (qa/play.js) over missions and duels.
const path=require('path'),L=require('./lib.cjs');
let fail=0;const ok=(c,n)=>{if(!c){fail++;console.log('FAIL',n)}else console.log('ok  ',n.split(':')[0])};
const open=async(o,fresh)=>{const p=await L.open(o||L.PHONE);await p.addScriptTag({path:path.join(__dirname,'play.js')});if(!fresh)await p.evaluate(()=>{try{GXST.close()}catch(e){}});
  await p.evaluate(()=>{ANIM=0;AIDELAY=0;window.duel=(n,seed)=>{const S=[['kael','tamsin','ironsq'],['slate','kira','primew']].map(a=>a.slice(0,n).map(p=>({p,u:[]})));GXH.setEnabled(false);newGame({fac:[0,1],players:[{human:true},{human:false,lvl:'normal'}],squads:S,ex:{noRocks:true},seed});resetGuide();flowReset();for(let k=0;k<200&&G.phase==='ask'&&G.round<1;k++)performMove({act:'ask',k:recOpt(G.q).o.k},G.q.side);render()}});return p};
const cont=async p=>{await p.reload();await p.waitForFunction(()=>document.querySelector('.sides'));await p.addScriptTag({path:path.join(__dirname,'play.js')});await p.evaluate(()=>{ANIM=0;AIDELAY=0;try{GXST.close()}catch(e){}});
  return p.evaluate(()=>{const b=document.querySelector('[data-start=load]');if(b)b.click();return !!b})};
const T={
  // reload after Fly: the last saved state has every move locked in; the round must still be flown
  async resume(){const p=await open();await p.evaluate(()=>{duel(2,5);render();for(const s of alive()){s.dial=dialOf(s).findIndex(m=>m.t==='S'&&m.s===2)}refresh()});
    const had=await cont(p);await p.waitForTimeout(1500);const r=await p.evaluate(()=>[G.phase,SIDES().every(planDone),document.getElementById('bfhint').textContent]);ok(had&&!(r[0]==='plan'&&r[1]),'reload after Fly goes on: '+JSON.stringify(r))},
  async over(){const p=await open();await p.evaluate(()=>{duel(1,5);G.winner='P1';G.phase='over';render();refresh()});ok(!await cont(p),'a finished battle is not offered as "Continue saved battle"')},
  async words(){const p=await open();const t=await p.evaluate(async()=>{startMission('m8');for(let n=0;n<200&&G.phase==='ask'&&G.round<1;n++)performMove({act:'ask',k:recOpt(G.q).o.k},G.q.side);BF.seenBrief=PHN.briefSeen=G.seed;document.getElementById('bfban').hidden=true;
      const s=bigs(0)[0],o=bigs(0)[1];s.en=2;G.round=1;G.phase='action';G.cur=s.id;Object.assign(o,{x:s.x+130,y:s.y});BF.key='';render();await new Promise(r=>setTimeout(r,300));
      const b=[...document.querySelectorAll('.bfact')].find(b=>/assist/i.test(b.textContent));if(!b)return 'no Assist button';b.click();await new Promise(r=>setTimeout(r,200));return document.getElementById('bfhint').textContent});
    ok(/^Assist: /.test(t),'mission action hint names the action: '+t)},
  // the title on a first visit, lesson list open: "Story mode" shows the story
  async story(){const p=await open(null,true);await p.waitForTimeout(900);await p.evaluate(()=>document.querySelector('[data-a=story]').click());await p.waitForTimeout(600);
    ok(await p.evaluate(()=>!!document.querySelector('[data-stop]')),'"Story mode" opens the story on a first visit')},
  // round 2: the ships have flown on from where the camera was set; every one of them must be on the board before the first tap
  async frame(){for(const [w,o] of [['phone',L.PHONE],['laptop',L.DESK]]){const p=await open(o);const r=await p.evaluate(async()=>{duel(1,5);const w=()=>new Promise(r=>setTimeout(r,500));await w();BF.seenBrief=PHN.briefSeen=G.seed;const [a,b]=alive();
        Object.assign(a,{x:440,y:250});Object.assign(b,{x:460,y:330});BF.fkey='';render();await w();   // framed close on the two
        Object.assign(a,{x:470,y:60});Object.assign(b,{x:470,y:840});G.round=2;BF.key='';render();await w();render();await w();
        const c=V3.r.domElement.getBoundingClientRect(),bar=document.getElementById('bfbar').getBoundingClientRect().top;V3.camera.updateMatrixWorld();
        return [G.phase,alive().map(s=>{const g=V3.ships[s.id].position.clone().project(V3.camera);return [(g.x+1)/2*c.width+c.left|0,(1-g.y)/2*c.height+c.top|0]}),innerWidth,c.top|0,Math.min(bar,c.bottom)|0]});
      ok(r[0]==='plan'&&r[1].every(([x,y])=>x>0&&x<r[2]&&y>r[3]&&y<r[4]),w+' round 2 shows every ship: '+JSON.stringify(r))}},
  async play(){for(const [k,o] of [['d2',L.PHONE],['m4',L.DESK],['m8',L.PHONE],['h1',L.PHONE],['first',L.PHONE]]){const p=await open(o);const r=await p.evaluate(k=>{if(k==='d2')duel(2,9);else if(k==='first')document.querySelector('[data-first]').click();else{DEFSEED=7;startMission(k)}return HUNT({seed:3,sec:7})},k);ok(r.taps>8&&!Object.keys(r.bad).length,'robot '+k+': '+r.taps+' taps '+JSON.stringify(r.bad));await p.context().close()}},
};
(async()=>{await L.start();const k=Object.keys(T).filter(k=>!process.argv[2]||process.argv[2].split(',').includes(k));
  await Promise.all(k.map(async k=>{try{await T[k]()}catch(e){ok(false,k+' threw: '+e.message.split('\n')[0])}}));
  for(const e of new Set(L.errs))if(!/chorus\.|WebSocket/.test(e))ok(false,'page error: '+e);await L.stop();console.log(fail?'hunt: '+fail+' FAIL':'hunt: green');process.exit(fail?1:0)})();
