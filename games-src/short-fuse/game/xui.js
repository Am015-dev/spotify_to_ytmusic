// ===================== xui.js: the add-on boxes on the page (switches, their jobs, their pieces) =====================
// The extra jobs (67-72) are open in the job list until switched off on the boxes page; the end wires stay off until picked.
const X_KEY='sf_boxes2';   // a new key: everybody starts with the extra jobs open once, whatever the old default stored
const xAll=()=>Object.fromEntries(XBOX.filter(b=>b.jobs).map(b=>[b.id,1]));
function xGet(){if(!UI.x){UI.x=lsGet(X_KEY,null)||Object.assign(xAll(),lsGet('sf_boxes',{}).x5?{x5:lsGet('sf_boxes',{}).x5}:{});if(!lsGet('sf_x4',0)){lsSet('sf_x4',1);UI.x.x4=1;lsSet(X_KEY,UI.x)}}return UI.x}   // x4 came later: it is open once for old players too
function xOn(id){return !!xGet()[id]}
// a rules page is there while its box is on, or while the job on the table came from it (the upright kit: only as that job was dealt)
function xBook(id){const g=UI.started&&G&&!G.over&&$('#start').hidden?G:null,b=XBOX.find(q=>q.id===id);return b.lv&&g?!!g.up:xOn(id)||!!g&&b.jobs.includes(g.mission)}
function jobList(){const o=[];for(let n=1;n<=66;n++)o.push(n);for(const b of XBOX)if(b.jobs&&xOn(b.id))o.push(...b.jobs);return o}
function jobStep(n,d){const l=jobList(),i=l.indexOf(n);return i<0?null:l[i+d]||null}
function xBoxes(){return XBOX.filter(b=>b.jobs&&xOn(b.id)).map(b=>[b.jobs[0],b.jobs[b.jobs.length-1],'Extra: '+b.nm])}
function xTitle(){const on=XBOX.filter(b=>xOn(b.id)&&(!b.jobs||b.jobs.includes(UI.setup.job))).map(b=>b.lv?b.lv[xGet()[b.id]-1]:b.nm);return on.length?`<p class="xon">With ${on.length} extra${on.length===1?'':'s'}: ${esc(on.join(', '))}${xGet().x5>1&&!ewOK(UI.setup.job)?'. Not in this job: end wires':''}</p>`:`<p class="xon">${XBOX.some(b=>b.jobs&&xOn(b.id))?'This job uses the base box only.':'Base box only.'}</p>`}
// the boxes are switched on the "Boxes and cards" page (boxpage.js); under More only the kit's level is left, while the kit is on
function xSwitches(){const b=XBOX.find(q=>q.lv);return (xOn(b.id)?`<div class="xsw">${xLevels(b)}</div>`:'')+crTables()}
function xToggle(id,v){xGet()[id]=+v;lsSet(X_KEY,xGet());sfx('select');renderStart()}
// ---------- the pencil sheets (68-70): they lie on the table; when a choice is asked, the boxes themselves glow and are tapped ----------
const X_ONSHEET={tickBox:1,drawLink:1};
const X_MAP=[[0,0],[1,0],[2,0],[3,0],[4,0],[5,0],[5,1],[5,2],[4,2],[2,2],[1,2],[0,2],[0,1],[3,2]];   // 70: column, row of each pair around the start, the lone cup last
function xSheet(V){const S=shOf(V);if(!S)return '';const D=SHEETS[S.k],q=V.q&&V.q.who===V.seat&&V.q.opts&&X_ONSHEET[V.q.kind]&&!UI.brief?V.q:null;
  const opt=r=>q?q.opts.findIndex(o=>o.d.r===r):-1;
  const node=(r,cls,inner,label)=>{const i=opt(r);return i>=0?`<button class="${cls} glow" data-xq="${i}" aria-label="${esc(label)}">${inner}</button>`:`<span class="${cls}">${inner}</span>`};
  const bx=(r,c,v,on)=>`<i class="xb${S.t[r][c]?' tk':on?' on':''}${v==='Y'?' y':''}">${v==='Y'?'Y':v}</i>`;let h='';
  const pass=!q&&V.legal&&!UI.sel&&decider()===V.seat&&V.legal.other.some(m=>m.a==='cup');
  const cups=n=>pass?`<button class="xcup glow" data-xcup aria-label="Take a break cup: pass and name who goes next">${X_CUP}<b>${n}</b></button>`:`<span class="xcup" title="Break cups">${X_CUP}<b>${n}</b></span>`;
  if(S.k==='dialGrid')h=D.cells.map((p,r)=>{const f=D.fx[r],full=!S.t[r].includes(0);return node(r,'xp'+(full?' full':''),`<span>${p.map((v,c)=>bx(r,c,v,1)).join('')}</span><em class="${f>0?'dn':f<0?'up':''}">${f>0?'−1':f<0?'+1':'0'}</em>`,shLabel(S.k,r))}).join('');
  else if(S.k==='leftRight')h=D.cells.map((p,r)=>{const nx=S.t[r].indexOf(0);return node(r,'xr'+(nx<0?' full':''),p.map((v,c)=>bx(r,c,v,c===nx)).join(''),shLabel(S.k,r))}).join('')+cups(S.cups);
  else{const P=r=>[X_MAP[r][0]*16.6+8.5,X_MAP[r][1]*36+14],L=S.link.concat(S.lone?1:0);
    h=`<svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">${L.map((l,r)=>{if(!l)return '';const [x,y]=P(r);return `<path d="M50 50L${x} ${y}" class="${r===LONE||S.t[r].includes(0)?'':'full'}"/>`}).join('')}</svg><span class="xst">Start</span>`+
      D.cells.map((p,r)=>`<div class="xn" style="left:${P(r)[0]}%;top:${P(r)[1]}%">${node(r,'xp'+(S.t[r].includes(0)?'':' full')+(S.link[r]?' lk':''),p.map((v,c)=>bx(r,c,v,S.link[r])).join('')+(D.cup.includes(r)?X_CUP:D.bonus.includes(r)?'<u>+</u>':''),shLabel(S.k,r))}</div>`).join('')+`<div class="xn" style="left:${P(LONE)[0]}%;top:${P(LONE)[1]}%">${node(LONE,'xp xlone'+(S.lone?' full':''),X_CUP,'The lone break cup')}</div><div class="xcups">${cups(S.cups)}</div>`}
  return `<div class="jc xs x-${S.k}${q?' ask':''}" ${q?'':'data-gx="missiond" role="button" tabindex="0"'} aria-label="The crew's sheet">${h}</div>`}
const X_CUP='<svg class="cup" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9h12v7a4 4 0 0 1-4 4H8a4 4 0 0 1-4-4z" fill="#fff" stroke="#1d1712" stroke-width="2"/><path d="M16 11h2.5a2.5 2.5 0 0 1 0 5H16M7 6c0-2 2-2 2-4M12 6c0-2 2-2 2-4" fill="none" stroke="#1d1712" stroke-width="2" stroke-linecap="round"/></svg>';
document.addEventListener('click',e=>{const c=e.target.closest&&e.target.closest('#tb [data-xcup]');if(c&&UI.V.legal){e.stopPropagation();const ms=UI.V.legal.other.filter(m=>m.a==='cup');if(ms.length===1)act(ms[0],UI.V.seat);else if(ms.length)startChoose(ms,false);return}
  const b=e.target.closest&&e.target.closest('#tb [data-xq]');if(!b||!UI.V||!UI.V.q)return;e.stopPropagation();sfx('select');answer(+b.dataset.xq)},true);
// the job card in words
function xNow(V){const S=shOf(V);if(!S)return [];const D=SHEETS[S.k],o=[],n=r=>D.cells[r].map(boxName).join(' and ');
  if(S.k==='dialGrid')o.push(`The fuse started at ${S.start}. Full pairs: ${S.t.filter(t=>!t.includes(0)).length} of 13.`,`Burn a step: ${D.fx.map((f,r)=>f>0&&S.t[r].includes(0)?n(r):0).filter(Boolean).join('; ')||'none left'}.`,`Turn it back: ${D.fx.map((f,r)=>f<0&&S.t[r].includes(0)?n(r):0).filter(Boolean).join('; ')||'none left'}.`);
  else{const v=NUMS.concat(['Y']).filter(x=>shOpen(S.k,S,x).length).map(boxName);o.push(`May be cut now: ${v.join(', ')||'nothing'}.`,`Break cups ready: ${S.cups}.`)}return o}
// ---------- 66: the bunker floor, shown while the crew picks where to go ----------
function xBunkerMap(V){const q=V.q,b=V.ms&&V.ms.bunker;if(!b||!q||q.who!==V.seat||(q.kind!=='bkMove'&&q.kind!=='bkArrange'))return '';const F=BUNKER.floors[b.f];let h='';
  for(let r=0;r<4;r++)for(let c=0;c<3;c++){const k=r+','+c,me=b.r===r&&b.c===c,wall=(a,z)=>(F.walls||[]).includes(a+'|'+z);
    h+=`<span class="${me?'me':''}${wall(k,r+','+(c+1))?' wr':''}${wall(k,(r+1)+','+c)?' wb':''}">${me?'<b>Crew</b>':''}${F.squares[k]||''}</span>`}
  const s=b.sides;return `<div class="bkmap"><small>${esc(F.name)} · up ${s.U}, right ${s.R}, down ${s.D}, left ${s.L}, action ${b.action}</small><div>${h}</div></div>`}
// ---------- 71: the hearts, and a couple's years together ----------
function heartPic(){const u=typeof window!=='undefined'&&window.gxExp&&gxExp('token-heart');return u?`<img alt="" src="${u}" style="width:100%;height:100%;object-fit:contain">`:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21C5 15.500 2 12 2 8a5.200 5.200 0 0 1 10-2 5.200 5.200 0 0 1 10 2c0 4-3 7.500-10 13z" fill="#e0315a" stroke="#1d1712" stroke-width="2"/></svg>'}
function xHeart(V,st){const h=V.ms.hearts;return h&&h.at[st.owner]===st.i?`<i class="hrt" title="${st.mine?'Your heart: your partner may point here':'The heart: you may point here'}">${heartPic()}</i>`:''}
function xYears(s){if(s.job===CR_JOB)return crLevels(s);if(!hasRule(s.job,'hearts'))return '';const y=s.years||0;return `<div class="seg" role="group" aria-label="Years together"><span class="seglbl">Couple</span><button class="btn small" data-a="years" data-v="-1" aria-label="One year less"${y?'':' disabled'}>−</button><span class="xyr">${y?y+(y===1?' year':' years'):'No'}</span><button class="btn small" data-a="years" data-v="1" aria-label="One year more">+</button></div>`}
// ---------- the upright kit: one switch with three steps ----------
function xLevels(b){const v=xGet()[b.id]||0;return `<div class="xrow xlv"><span><b>${esc(b.nm)}</b><small>${['The wires stand on the table, nothing else changes.','Two more wires, 0 and 13. A wrong number there is a plain miss.','Two more wires, 0 and 13. A wrong number there explodes.'][v-1]}</small></span><div class="seg" role="group" aria-label="${esc(b.nm)}">${b.lv.map((l,i)=>`<button class="btn small${v===i+1?' on':''}" data-a="xbox" data-x="${b.id}" data-v="${i+1}" aria-pressed="${v===i+1}">${esc(l)}</button>`).join('')}</div></div>`}
const X_EWDOC={1:['probe','End wires','Two wires sort as 0 and 13: the very first or last of a stand. They match only each other. A wrong number there: no token, the owner just says so.'],
  2:['bomb','Live ends','Two wires sort as 0 and 13: the very first or last of a stand. They match only each other. A wrong number there explodes.']};
