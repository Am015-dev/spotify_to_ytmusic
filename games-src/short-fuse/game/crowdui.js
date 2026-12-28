// ===================== crowdui.js: the big crowd job (72) on the page: shared dial, stations with their fuses, call-outs, first and last card =====================
// Rules are in src/crowd.js. Nothing here runs in another job: every wrapper asks crUp() first.
const crUp=()=>!!(G&&G.cr);
BRIEFS[CR_JOB]='The whole town came to help. Every table has its own bomb, and one dial ties them all together.';
RULE_DOC.crowd=['fuse','One dial for all tables','A wrong guess at any table moves the shared dial on 1. At an end mark, on either side, it is one explosion. It stays there until it is moved away. A red wire is one explosion too. Play goes on, the explosions are counted at the end.'];
const crNm=t=>t?'Table '+(t+1):viewer()>=0?'You':'Table 1';
const crCut=t=>crOn(t,()=>[wires(x=>x.cut),wires()]);
const crBangs=()=>G.cr.red+G.cr.bang;
const crPl=(n,w)=>`${n} ${w}${n===1?'':'s'}`;
// ---------- the shared dial, in the place of the fuse ----------
function crDialHTML(){const cr=G.cr,c=[];for(let d=CR_BACK;d<=CR_END;d++)c.push(`<i class="${d===CR_BACK||d===CR_END?'end':''}${d<0?' neg':d>1?' hot':''}${d===cr.dial?' at':''}">${d===CR_BACK||d===CR_END?'✹':d===0?'0':d>0?'+'+d:'−'+-d}</i>`);
  const n=crBangs();return `<div class="crd" data-gx="missiond" role="button" tabindex="0" aria-label="Shared dial at ${cr.dial}, explosions ${n}"><div class="cells">${c.join('')}</div><b class="${n>4?'bad':n?'some':''}">${crPl(n,'explosion')}</b></div>`}
// ---------- the stations: every table with its wires and the fuses it holds ----------
// a fuse chip: lit = still open, green = safe. "mine" = my next pair of that number is the one that counts
function crFuse(v){const f=G.cr.fuse[v],left=remaining(v),next=!f.done&&left>0&&left<=2;return `<i class="crf${f.done?' ok':''}${next?f.t?' no':' yes':''}" title="Fuse ${v}: ${f.done?'safe':'open'}">${v}</i>`}
function crStations(){const cr=G.cr,now=G.tfx.wait&&cr.due&&cr.due.length&&!UI.brief?cr.due[0]:-1;let h='';
  for(let t=0;t<cr.n;t++){const [a,b]=crCut(t),fs=cr.dealt?NUMS.filter(v=>cr.fuse[v].t===t):[],lit=UI.crLit&&UI.crLit.t===t&&Date.now()<UI.crLit.till?' '+UI.crLit.k:'';
    h+=`<button class="crs${t?'':' me'}${now===t?' now':''}${cr.clear[t]?' clear':''}${lit}" data-crt="${t}" style="--p:${Math.round(a/b*100)}%" aria-label="${crNm(t)}: ${a} of ${b} wires cut. Tap to look"><span><b>${t&&cr.n>3&&innerWidth<600?"T"+(t+1):crNm(t)}</b><em>${cr.clear[t]?'✓ clear':a+'/'+b}</em></span><span class="fs">${cr.dealt?fs.map(crFuse).join('')||'<small>–</small>':cr.n>3?'':'<small>fuses come soon</small>'}</span></button>`}
  return h}
function crRender(){const tb=document.getElementById('tb');if(!tb)return;let e=document.getElementById('crowd');const on=crUp();tb.classList.toggle('crowd',on);
  if(!on){if(e)e.remove();crPeek(null);return}
  if(!e){e=document.createElement('div');e.id='crowd';e.setAttribute('role','group');e.setAttribute('aria-label','All tables and their fuses');document.getElementById('strip').after(e)}
  e.className='n'+G.cr.n;const h=crStations();if(e._s!==h){e._s=h;e.innerHTML=h}}
fuseHTML=(o=>function(){return crUp()?crDialHTML():o()})(fuseHTML);
renderTable=(o=>function(V){crRender();return o(V)})(renderTable);
fuseStart=(o=>function(n,np){return n===CR_JOB?'0 on the shared dial':o(n,np)})(fuseStart);
// ---------- one tap looks at a table: its stands as everybody there sees them, its cards, what it still owes ----------
function crPeek(t){UI.crPk=t;let p=document.getElementById('crpeek');if(t==null){if(p)p.remove();return}
  const cr=G.cr,[a,b]=crCut(t);if(!p){p=document.createElement('div');p.id='crpeek';p.setAttribute('role','dialog');document.getElementById('tb').appendChild(p)}p.setAttribute('aria-label',crNm(t));
  const rows=t?crOn(t,()=>{const K=knowledge(0);return K.seats.map(q=>`<div class="cpr"><b>${esc(q.nm)}</b><span>${K.stands.filter(s=>s.owner===q.i).map(s=>s.slots.map((x,k)=>{const sl=G.st[s.i].w[k],i=sl.tok.map(tokInfo).filter(Boolean)[0];return sl.cut?`<i class="c">${VN(cv(sl.id))[0]==='y'?'Y':cv(sl.id)}</i>`:`<i class="u">${i?`<u>${esc(i.s)}</u>`:''}</i>`}).join('')).join('')}</span></div>`).join('')}):'';
  const fs=crOn(t,()=>NUMS.filter(v=>cr.dealt&&cr.fuse[v].t===t).map(v=>({v,ok:cr.fuse[v].done,c:cutCount(v)})));
  const cs=crOn(t,()=>cr.dealt?cr.pairs.filter(c=>c.t===t).map(c=>({c,open:crReady(c)})):[]);
  p.innerHTML=`<div class="cph"><h2>${t?crNm(t):'Your table'}</h2><em>${a} of ${b} wires cut</em><button class="gx-x" data-crx aria-label="Close">×</button></div>
   ${fs.length?`<p>${fs.map(f=>`<span class="cpf"><i class="crf${f.ok?' ok':''}">${f.v}</i>${f.ok?'safe':f.c+' of 4 cut'}</span>`).join('')}</p><p class="cpn">${fs.some(f=>!f.ok)?(t?`Keep your last pair of ${fs.filter(f=>!f.ok).map(f=>f.v+'s').join(', ')} until this table has cut all four.`:'The others wait for these: cut all four of each early.'):'All its fuses are safe.'}</p>`:'<p class="cpn">No fuse lies here.</p>'}<p class="cpn">Orange fuse: open. Green: safe. Red line: your table has one pair of it left, wait. White line: cut it.</p>
   ${cs.length?`<p>${cs.map(x=>`<span class="cpf"><i class="crp">${x.c.a}·${x.c.b}</i>${x.c.used?'card played':x.open?'card open: moves the dial 1, once':`card opens with a cut pair of ${x.c.a} and of ${x.c.b}`}</span>`).join('')}</p>`:''}${rows}`}
document.addEventListener('click',e=>{const q=s=>e.target.closest&&e.target.closest(s);
  if(q('[data-crx]')||UI.crPk!=null&&!q('#crpeek')&&!q('[data-crt]')){const x=q('[data-crx]');crPeek(null);if(x)return}
  const s=q('[data-crt]');if(s&&crUp()){const t=+s.dataset.crt;sfx('select');crPeek(UI.crPk===t?null:t);return}
  const c=q('[data-crc]');if(c&&crUp()&&!G.over){const i=+c.dataset.crc;sfx('select');UI.sel=UI.sel&&UI.sel.mode==='crowd'&&UI.sel.c===i?null:{mode:'crowd',off:true,offSeat:UI.V.seat,c:i,tg:[]};clearTimeout(UI.aiT);UI.aiT=null;TBL.sayT=0;refresh()}});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&UI.crPk!=null)crPeek(null)});
// a choice of a two-number card: its two buttons stand where other answers stand
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-chip]');if(!b||!UI.sel||UI.sel.mode!=='crowd')return;const it=(TBL.items||[])[+b.dataset.chip];e.stopImmediatePropagation();e.preventDefault();
  const m=UI.sel;UI.sel=null;if(it&&it.d){const n0=G.cr.evN,r=act({a:'shift',c:m.c,d:it.d},UI.V.seat);if(r&&r.success!==false)crTold(n0)}else refresh()},true);
trayItems=(o=>function(V){if(!crUp())return o(V);if(UI.sel&&UI.sel.mode==='crowd'&&V.seat>=0&&!G.over)return [{t:'param',d:-1,label:'Dial back 1'},{t:'param',d:1,label:'Dial on 1'},{t:'cancel',label:'✕'}];return o(Object.assign({},V,{off:(V.off||[]).filter(m=>m.a!=='shift')}))})(trayItems);
// the two-number cards of my table lie with the gear
gearHTML=(o=>function(V){if(!crUp()||!G.cr.dealt)return o(V);const can=i=>(V.off||[]).some(m=>m.a==='shift'&&m.c===i);
  return o(V)+G.cr.pairs.map((c,i)=>c.t?'':can(i)?`<button class="crk glow" data-crc="${i}" aria-label="Card ${c.a} and ${c.b}: move the shared dial 1"><b>${c.a}·${c.b}</b><span>Dial ±1</span></button>`:`<div class="crk${c.used?' used':''}" data-gx="missiond" role="button" tabindex="0" aria-label="Card ${c.a} and ${c.b}"><b>${c.a}·${c.b}</b><span>${c.used?'Used':'cut both'}</span></div>`).join('')})(gearHTML);
// ---------- the call-outs: one line and a light ----------
// what the last events mean to me, in one line
function crLine(ev){const o=[];for(const e of ev){const w=e.t?crNm(e.t):viewer()>=0?'Your table':'Table 1',v=(/fuse (\d+)/.exec(e.x)||[])[1],left=v?remaining(+v):0;
    if(e.k==='safe')o.push(`${w} made fuse ${v} safe: dial back 1.${e.t&&left?` Your ${v}s are free now.`:''}`);
    else if(e.k==='early')o.push(`${w} finished its ${v}s too early: dial on 1.`);
    else if(e.k==='miss')o.push(`${w} guessed wrong: dial on 1.`);
    else if(e.k==='card')o.push(`${w} played a card: dial ${/ on 1/.test(e.x)?'on':'back'} 1.`);
    else if(e.k==='red')o.push(`${w} cut the red wire: an explosion!`);
    else if(e.k==='bang')o.push('End mark: an explosion!');
    else if(e.k==='clear')o.push(`${w} is clear.`)}
  return o.slice(-2).join(' ')}
const crBad=ev=>ev.some(e=>e.k==='bang'||e.k==='red');
function crTold(n0){const ev=G.cr.ev.filter(e=>e.i>n0);if(!ev.length||G.over)return;const bad=crBad(ev),t=crLine(ev),e=ev.find(x=>x.k!=='bang')||ev[0];
  UI.crLit={t:e.t,k:bad?'boom':e.k==='safe'||e.k==='clear'?'good':'bad',till:Date.now()+plRead(t)};crRender();
  TBL.capSeat=-1;TBL.cap=bad||e.k==='miss'||e.k==='early'?'bad':'good';setSay(t,plRead(t));plWait();const l=document.getElementById('live');if(l)l.textContent=t;
  const d=document.querySelector('.crd');if(d&&ANIM){d.classList.remove('hop');void d.offsetWidth;d.classList.add('hop')}
  if(bad){sfx('boom');plTick(60)}else if(e.k==='safe')sfx('phew');else if(e.k!=='clear')sfx('dial')}
// a turn at my own table: its result first, then what it did to the dial
plResult=(o=>function(log,tok,kind){if(!crUp())return o(log,tok,kind);if(G.over||UI.crStepping){if(G.over)TBL.sayT=0;return}
  const ev=G.cr.ev.filter(e=>e.i>(UI.crSeen||0)&&e.t===0);UI.crSeen=G.cr.evN;const own=log.filter(l=>!G.cr.ev.some(e=>e.x===l.t));
  o(own,tok,kind);if(!ev.length)return;const say=document.getElementById('say'),t=(own.some(l=>l.c!=='turn'&&/Hit|Miss|solo-cuts/.test(l.t))?say.textContent.split(/(?<=[.!]) (?=[A-Z])/).slice(0,/^(Match|Miss)!/.test(say.textContent)?2:1).join(' ')+' ':'')
    +ev.filter(e=>e.k!=='clear').map(e=>e.k==='safe'?`Fuse ${/fuse (\d+)/.exec(e.x)[1]} is safe: dial back 1.`:e.k==='bang'?'An explosion!':e.k==='red'?'That was the red wire: an explosion!':e.k==='early'?(v=>`Too early, fuse ${v} waits at ${crNm(G.cr.fuse[v].t)}: dial on 1.`)(/fuse (\d+)/.exec(e.x)[1]):e.k==='miss'?'Dial on 1.':'').join(' ')+(ev.some(e=>e.k==='clear')?' Your table is clear.':'');
  crTold(ev[0].i-1);TBL.cap=crBad(ev)||kind==='miss'||ev.some(e=>e.k==='early')?'bad':'good';TBL.sayT=0;setSay(t.trim(),plRead(t));plWait()})(plResult);
// ---------- pacing: the other tables play between two turns of mine, one after the other, at a pace the eye can follow ----------
schedule=(o=>function(){if(!crUp()||!G.tfx.wait||G.q||G.over)return o();
  if(UI.aiT||UI.pause||!UI.started||aiHeld()||UI.sel&&UI.sel.off||UI.crPk!=null||window.GXR&&GXR.isOpen()){if(UI.crPk!=null&&!UI.aiT)UI.aiT=setTimeout(()=>{UI.aiT=null;schedule()},300);return}
  const cr=G.cr,play=cr.due&&cr.due.length;let d=ANIM?(play?1700/(cr.n-1):120)/UI.speed:0;if(ANIM&&UI.aiNotBefore)d=Math.max(d,UI.aiNotBefore-Date.now());
  if(!ANIM)d=0;aiLater(()=>{if(!crUp()||G.over||UI.pause)return;const n0=G.cr.evN;let s=null;UI.crStepping=1;try{s=crStep();if(s)refresh()}catch(e){console.error(e)}finally{UI.crStepping=0}
    UI.crSeen=G.cr.evN;if(s&&!G.over)crTold(n0);schedule()},d)})(schedule);
sayText=(o=>function(V){if(!crUp()||G.over||UI.brief)return o(V);if(UI.sel&&UI.sel.mode==='crowd')return 'Move the shared dial which way?';
  if(G.tfx.wait)return G.cr.clear[0]&&V.seat>=0?'Your table is clear. The other tables finish.':'The other tables play one turn each.';
  // the number I am about to finish: does its fuse lie elsewhere and is it still open?
  const s=UI.sel,v=s&&s.mode==='dual'&&s.v!=null?s.v:null,f=v&&G.cr.fuse[v];if(f&&V.legal&&!s.tg.length&&G.cr.dealt&&!f.done&&remaining(v)<=2)return f.t?`Last pair of ${v}s: ${crNm(f.t)} holds fuse ${v}. The dial would go on 1.`:`Last pair of ${v}s: your fuse ${v} gets safe, dial back 1.`;
  return o(V)})(sayText);
jobState=(o=>function(V){if(!crUp())return o(V);const cr=G.cr;return [`Shared dial at ${cr.dial}: ${CR_END-cr.dial} on or ${cr.dial-CR_BACK} back to an end mark.`,`Explosions: ${cr.red} by red wires, ${cr.bang} by the dial.`].concat(cr.dealt?[...Array(cr.n).keys()].map(t=>`${crNm(t)}: `+(NUMS.filter(v=>cr.fuse[v].t===t).map(v=>`fuse ${v}${cr.fuse[v].done?' (safe)':''}`).concat(cr.pairs.filter(c=>c.t===t).map(c=>`card ${c.a} and ${c.b}${c.used?' (used)':''}`)).join(', ')||'no card')):[]).concat(o(V))})(jobState);
// a red wire or an end mark is a blow, not a clean cut
diffFx=(o=>function(a,b){o(a,b);if(crUp()&&UI.crStepping)UI.lastKind=null})(diffFx);
// ---------- first and last card ----------
function crBrief(V){const cr=G.cr,mine=NUMS.filter(v=>cr.dealt&&cr.fuse[v].t===0),ex=NUMS.find(v=>cr.fuse[v].t===1);const cells='<i class="end neg">✹</i><i class="neg">−1</i><i class="at">0</i><i>+1</i><i class="hot">+2</i><i class="hot">+3</i><i class="end hot">✹</i>';
  return `<div class="card2 briefc crb"><h2>${cr.n} tables, one dial</h2><p class="bgoal">You sit at one of ${cr.n} tables. Everybody cuts all their wires. Keep the explosions at 4 or less.</p>
   <div class="crr dl"><div class="crd"><div class="cells">${cells}</div></div><p><b>Shared dial.</b> A wrong guess at any table moves it on 1. An end mark, left or right, is an explosion.</p></div>
   <div class="crr"><span class="fs"><i class="crf">7</i><i class="crf ok">7</i></span><p><b>Fuses.</b> The table that holds fuse 7 should cut all its 7s first: dial back 1. Any other table that finishes its 7s sooner: dial on 1.</p></div>
   <div class="crr"><span class="fs"><i class="crf redw">R</i></span><p><b>Red wire.</b> One explosion. Nobody stops playing.</p></div>
   ${mine.length?`<p class="crmine">Your fuses: ${mine.map(v=>`<i class="crf">${v}</i>`).join('')} The others wait for these.</p>`:cr.dealt?'':'<p class="crmine">The fuses are dealt after the opening tokens.</p>'}
   ${cr.pairs.some(c=>c.t===0)&&cr.dealt?'<p>Your two-number card opens with a cut pair of both numbers. It moves the dial 1, either way, any time.</p>':''}
   <p class="blg">After each turn here every other table plays one turn. Tap a table to look at it.</p><button class="big go" data-a="briefok">Go</button></div>`}
function crEndCard(){const cr=G.cr,n=crBangs(),b=crBand(n),i=CR_BANDS.indexOf(b),rng=['0–4','5–10','11–15','16+'];
  const row=[...Array(cr.n).keys()].map(t=>crOn(t,()=>`<tr${t?'':' class="me"'}><td>${t?'Table '+(t+1):viewer0()?'You':'Table 1'}</td><td>${G.stats.miss-crReds()}</td><td>${crReds()?'✹':'–'}</td></tr>`)).join('');
  return `<div class="card2 end crend ${G.over.win?'win':'lose'}"><h2>${crPl(n,'explosion')}</h2><p class="endline">${b[2]}</p><div class="crband">${CR_BANDS.map((x,j)=>`<span class="${j===i?'on':''}"><b>${rng[j]}</b>${x[1]}</span>`).join('')}</div>
   <p class="endstar ${G.over.win?'got':''}">${G.over.win?'✓ Job done!':'Job done needs 4 or less. Try again?'}</p><p class="endstat">${cr.red} by red wires · ${cr.bang} by the dial</p><table><tr><th></th><th>Wrong guesses</th><th>Red cut</th></tr>${row}</table>
   <div class="row"><button class="big go" data-a="again">${ico('flip')}Again</button><button class="big" data-a="board">${ico('map')}Jobs</button></div></div>`}
const viewer0=()=>crMe().seats.some(q=>q.human);
const crReds=()=>G.reds||0;   // red wires cut by a wrong pointing (a red shown at the end is not one)
renderOverlays=(o=>function(V){if(!crUp()||!(UI.brief||G.over))return o(V);const ov=document.getElementById('over'),cv=document.getElementById('cover'),put=(e,h)=>{e.hidden=!h;if(e._s!==h){e._s=h;e.innerHTML=h}};put(cv,G.over?'':crBrief(V));put(ov,G.over?crEndCard():'')})(renderOverlays);
// ---------- the start page: the printed difficulty beside the crew, the number of tables under More ----------
fixSetup=(o=>function(s){s=o(s);if(s.job===CR_JOB){if(!s.ct){s.ct=3;s.np=4}if(!s.cl)s.cl=1;if(!crFits(s.ct,s.np))s.ct=4}return s})(fixSetup);
xYears=(o=>function(s){return s.job!==CR_JOB?o(s):`<div class="seg" role="group" aria-label="Difficulty"><span class="seglbl">Level</span>${[1,2,3].map(l=>`<button class="btn small${s.cl===l?' on':''}" data-crset="cl" data-v="${l}">${CR_LV[l]}</button>`).join('')}</div><p class="xon">${s.ct} tables of ${s.np}: ${s.ct*s.np} people. ${['','Fuses are dealt before the opening tokens.','Fuses are dealt after the opening tokens.','Fuses after the tokens, 2 yellow wires at each table.'][s.cl]}</p>`})(xYears);
xSwitches=(o=>function(){const s=UI.setup;return o()+(s.job!==CR_JOB?'':`<div class="seg" role="group" aria-label="Tables"><span class="seglbl">Tables</span>${[3,4,5,6].map(n=>`<button class="btn small${s.ct===n?' on':''}" data-crset="ct" data-v="${n}" ${crFits(n,s.np)?'':'disabled'}>${n}</button>`).join('')}</div>`)})(xSwitches);
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-crset]');if(!b||b.disabled)return;UI.setup[b.dataset.crset]=+b.dataset.v;fixSetup();sfx('select');renderStart()});
netPlan=(o=>function(s){return s.job===CR_JOB?{err:'Big Crowd is not played online: the computers fill the other tables. Pick another job.'}:o(s)})(netPlan);
