// ===================== clues.js: my own notes, one hint on request, one worked example =====================
// The deduction is the game: the table shows only facts (order, tokens, cut wires, "≠" marks). What a wire can be is worked out by the player,
// who can write it on the wire ("Notes"). The bulb works out ONE wire (src/facts.js) when asked. Nothing computed shows by itself.
const CL={pad:null,hint:null,ex:null,noting:false};
const clKey=()=>G.seed+':'+G.mission+':'+(UI.V?UI.V.seat:-1);
const clMoment=()=>G.logN+':'+G.turn;
const clMine=()=>{const V=UI.V;return !!(V&&V.seat>=0&&V.legal&&decider()===V.seat&&!G.q)};
function clCan(){const V=UI.V;return !!(G&&!G.over&&UI.started&&!UI.tut&&!UI.brief&&V&&V.seat>=0&&passTo()<0)}
function clSlot(u){for(const st of UI.V.stands)for(let k=0;k<st.slots.length;k++)if(st.slots[k].u===u)return {si:st.i,k,x:st.slots[k],mine:st.mine,own:st.owner};return null}
// ---------- notes: {wire uid: [codes]} of the current game and seat, kept over a reload ----------
function notes(){const k=clKey();if(!CL.n||CL.n.k!==k){const s=lsGet('sf_notes',null);CL.n=s&&s.k===k?s:{k,m:{}}}return CL.n.m}
function noteSet(u,codes){const m=notes();if(codes.length)m[u]=codes.sort((a,b)=>a-b);else delete m[u];lsSet('sf_notes',CL.n)}
const clNm=c=>c===13?'Y':c===14?'R':c===15?'E':String(c);
function clShort(a){const b=a.filter(c=>c<13),c=a.filter(c=>c>12).map(clNm).join(''),n=b.length,run=n>2&&b[n-1]-b[0]===n-1;
  const t=run?b[0]+'-'+b[n-1]:n>3?b.slice(0,2).join('·')+'…':b.join('·');return t+c}
function noteBtn(){return clCan()&&!(window.GXST&&GXST.active())&&UI.V.stands.some(s=>!s.mine&&s.slots.some(x=>!x.cut))?`<button class="chip sm nb${CL.noting?' on':''}" data-note aria-pressed="${CL.noting}">${CL.noting?'Done':'Notes'}</button>`:''}
function padClose(){if(CL.pad){CL.pad.remove();CL.pad=null}}
function padOpen(u){padClose();const f=clSlot(u),t=tileEl(u),tb=document.getElementById('tb');if(!f||!t)return;const V=UI.V;
  const codes=[];for(let v=1;v<=V.blueMax;v++)codes.push(v);if(V.tot.Y)codes.push(13);if(V.markers.redN)codes.push(14);if(V.ew)codes.push(15);
  const p=CL.pad=document.createElement('div');p.id='npad';p.dataset.u=u;p.setAttribute('role','group');p.setAttribute('aria-label',nm(f.own)+"'s wire "+LET(f.k)+': what it could be');
  p.innerHTML=codes.map(c=>`<button data-nc="${c}" class="${c===13?'y':c===14?'r':c===15?'e':''}" aria-label="${c===13?'yellow':c===14?'red':c===15?'end wire':c}" aria-pressed="${(notes()[u]||[]).includes(c)}">${clNm(c)}</button>`).join('');
  p.style.setProperty('--n',Math.min(7,codes.length));tb.appendChild(p);const b=tb.getBoundingClientRect(),z=b.width/(tb.offsetWidth||1),sr=t.closest('.stand').getBoundingClientRect(),r=t.getBoundingClientRect(),m=document.getElementById('mine').getBoundingClientRect();
  const h=p.offsetHeight,w=p.offsetWidth,below=(sr.bottom-b.top)/z+6,above=(sr.top-b.top)/z-h-6;
  p.style.top=(below+h<=(m.top-b.top)/z||above<0?below:above)+'px';p.style.left=Math.max(6,Math.min(tb.offsetWidth-w-6,(r.left-b.left+r.width/2)/z-w/2))+'px';clDecorate()}
document.addEventListener('click',e=>{const q=s=>e.target.closest&&e.target.closest(s);const stop=()=>{e.stopPropagation();e.preventDefault()};
  if(q('[data-note]')){stop();CL.noting=!CL.noting;padClose();UI.sel=null;TBL.sayT=0;sfx('select');refresh();return}
  const n=q('#npad [data-nc]');if(n){stop();const u=+CL.pad.dataset.u,c=+n.dataset.nc,a=(notes()[u]||[]).slice(),i=a.indexOf(c);if(i<0)a.push(c);else a.splice(i,1);noteSet(u,a);n.setAttribute('aria-pressed',i<0);sfx('select');clDecorate();return}
  if(!CL.noting||!q('#tb'))return;
  const t=q('#crew .tile');if(t&&!t.closest('.cmp')&&!t.classList.contains('cut')){stop();const u=+t.dataset.u;if(CL.pad&&+CL.pad.dataset.u===u)padClose();else padOpen(u);clDecorate();return}
  padClose();clDecorate();if(q('#mine .tile')){stop();toast('Tap Done first, then play.')}},true);
// ---------- where a wire sits, in words ----------
function clWhere(r,who){const n=x=>x.v==='Y'?'yellow':VN(x.v);return r.l&&r.r?`between ${who} ${n(r.l)} and ${n(r.r)}`:r.r?`left of ${who} ${n(r.r)}`:r.l?`right of ${who} ${n(r.l)}`:''}
// ---------- the hint: one wire, when the bulb is tapped; a second tap shows the move (gx-help) ----------
function clHint(){const V=UI.V,sel=UI.sel;let t=null,us=[],txt='';
  if(sel&&sel.mode==='dual'&&sel.tg.length===1)t={si:sel.tg[0].st,k:sel.tg[0].k};
  else{const b=scBest(V),m=b&&b.m;if(!m)return false;if(m.a==='dual'&&ownerOf(m.st)!==V.seat)t={si:m.st,k:m.ks[0]};
    else{txt='Hint: '+scHint(V,m);if(m.a==='solo')us=V.stands.filter(s=>s.mine).flatMap(s=>s.slots).filter(x=>!x.cut&&x.v===m.v).map(x=>x.u)}}
  let vals=null;if(t){const r=factRead(V,t.si,t.k),x=factStand(V,t.si).slots[t.k],own=nm(ownerOf(t.si))+"'s";us=[x.u];vals=r.vals;
    const w=clWhere(r,'the');txt=factKnown(x)?`Hint: ${own} token says ${factList(vals)}.`:`Hint: ${own} ${scOrd(t.k+1)} wire${w?' is '+w:', low to high'}: ${factList(vals)}.`;
    if(vals.includes(14)&&vals.length>1)txt+=' It may be red!';if(V.ew===2&&vals.includes(15)&&vals.length>1)txt+=' An end wire explodes!'}
  if(t&&factKnown(factStand(V,t.si).slots[t.k]))vals=null;   // its token already says it
  CL.hint={at:clMoment(),us,vals,txt};return true}
const hintOn=()=>!!(CL.hint&&G&&CL.hint.at===clMoment()&&clMine());
document.addEventListener('click',e=>{if(!e.target.closest||!e.target.closest('#bulbbtn')||!G||!UI.started||G.over||UI.brief||(window.GXST&&GXST.active()))return;
  if(G.q||hintOn())return;   // an open question, or the second tap: the shared helper points at the move
  e.stopImmediatePropagation();e.preventDefault();if(!clMine()){toast('Hints come on your turn.');return}
  if(clHint()){TBL.sayT=0;sfx('select');refresh()}},true);
// ---------- one worked example, on the first turn of the first job ----------
function clExample(){if(CL.ex||G.mission!==1||!clCan()||!clMine()||lsGet('sf_example',0)||Date.now()<TBL.sayT||(window.GXST&&GXST.active()))return;
  const V=UI.V;let best=null,bs=99;for(const st of V.stands)if(!st.mine)st.slots.forEach((x,k)=>{if(x.cut||factKnown(x))return;const r=factRead(V,st.i,k);if(!r.l&&!r.r)return;
    const lo=r.l?r.l.s:1,hi=r.r?r.r.s:V.blueMax;const gone=[];for(let v=lo;v<=hi;v++)if(!r.vals.includes(v))gone.push(v);if(!r.vals.length||gone.length>1)return;   // the order, and at most one number that is used up
    const near=Math.min(r.l?k-r.l.k:9,r.r?r.r.k-k:9),s=Math.abs(r.vals.length-2)*2+near+gone.length*3;if(s<bs){bs=s;best={u:x.u,r,gone,who:nm(st.owner)+"'s"}}});
  if(!best)return;lsSet('sf_example',1);noteSet(best.u,best.r.vals.slice());
  CL.ex={at:clMoment(),u:best.u,until:Date.now()+6000,txt:`Example: ${clWhere(best.r,best.who)}, ${best.gone.length?`and every ${best.gone[0]} is known. `:'so '}${best.gone.length?'So ':''}${factList(best.r.vals)}: noted.`};setTimeout(()=>{if(G&&UI.started)refresh()},6050)}
const exOn=()=>!!(CL.ex&&G&&CL.ex.at===clMoment()&&clMine());
// ---------- drawing: strips and rings on the wires ----------
function clDecorate(){const tb=document.getElementById('tb');if(!tb)return;tb.querySelectorAll('.nte').forEach(e=>e.remove());tb.querySelectorAll('.hring,.npick').forEach(e=>e.classList.remove('hring','npick'));
  if(!G||!UI.V||UI.V.seat<0||G.over)return;
  const strip=(u,t,c)=>{const e=tileEl(u);if(!e||e.classList.contains('cut'))return;const i=document.createElement('i');i.className='nte'+c+(t.length>5?' lg':'');i.textContent=t;e.appendChild(i)};
  const m=notes();for(const u in m){const f=clSlot(+u);if(f&&!factKnown(f.x))strip(u,clShort(m[u]),'')}
  if(CL.pad){const e=tileEl(CL.pad.dataset.u);if(e&&!e.classList.contains('cut'))e.classList.add('npick');else padClose()}
  if(hintOn()){CL.hint.us.forEach(u=>{const e=tileEl(u);if(e)e.classList.add('hring')});if(CL.hint.vals)strip(CL.hint.us[0],clShort(CL.hint.vals),' hnt')}
  if(exOn()){const e=tileEl(CL.ex.u);if(e)e.classList.add('hring')}}
(function(){const o=refresh;refresh=function(){if(CL.noting&&!clCan()){CL.noting=false;padClose()}o();try{if(G&&UI.started){const x=CL.ex;clExample();clDecorate();if(CL.ex!==x)setSay(sayText(UI.V))}}catch(e){console.error(e)}}})();
(function(){const o=kitReset;kitReset=function(){CL.hint=CL.ex=null;CL.noting=false;padClose();return o.apply(this,arguments)}})();
(function(){const o=sayText;sayText=function(V){const t=o(V);if(!clCan())return t;
  if(CL.noting)return CL.pad?'Tap every number it could be.':'Notes: tap a crew wire, then its numbers.';
  const s=UI.sel,on=u=>!s||(s.mode==='dual'&&s.v==null&&s.tg.length===1&&G.st[s.tg[0].st].w[s.tg[0].k].u===u);
  if(hintOn()&&(!s||on(CL.hint.us[0])))return CL.hint.txt;
  if(exOn()&&!s)return Date.now()<CL.ex.until?CL.ex.txt:'Now you: work out a wire, then tap it.';
  return t}})();
