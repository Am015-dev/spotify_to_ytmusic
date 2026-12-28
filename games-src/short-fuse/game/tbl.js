// ===================== tbl.js: the table (board-first view) =====================
// The whole screen is the table: a fuse that burns down, the crew's stands as rows of wire tiles, equipment cards on the felt and
// my own stand along the bottom edge. Every action is a tap or a drag on a piece: glowing pieces are the legal ones.
// Text: one status line of 8 words or fewer; everything else is shown (glows, coins, flips, sparks, a ghost finger).
const TBL={fxq:[],lay:null,sig:'',ann:null,drag:null,sayT:0,ghostSig:'',tray:'',lastG:null,vsig:''};
const TOKC={n:'b',y:'y',p:'p',c:'c',f:'f'};
function tokInfo(t){if(!t)return null;if(t.t==='n')return t.v==='Y'?{c:'y',s:'Y'}:{c:'b',s:String(t.v),sp:t.sp};if(t.t==='y')return {c:'y',s:'Y'};
  if(t.t==='w')return {c:'e',s:'E'};if(t.t==='p')return {c:'p',s:t.v==='e'?'E':'O'};if(t.t==='c')return {c:'c',s:'×'+t.v};if(t.t==='f')return {c:'f',s:'≠'+(t.v==='Y'?'Y':t.v)};return null}
// ---------- what glows ----------
// returns {u:Map(uid -> kind), plates:Set(seat), solo:Set(value)}; kinds: val (a number I can say), solo (a solo cut), tgt (a wire to point at), opt (an answer), flip (my face-down wire), rev (reveal)
function glowInfo(V){const g={u:new Map(),plates:new Set()};
  if(!V||V.seat<0||G.over||UI.brief||passTo()>=0||UI.paused)return g;
  const me=V.seat,sel=UI.sel,L=V.legal;const add=(u,k)=>{if(u!=null&&!g.u.has(u))g.u.set(u,k)};const addSK=(si,k,kind)=>{const sl=G.st[si]&&G.st[si].w[k];if(sl)add(sl.u,kind)};
  if(V.q&&V.q.who===me&&V.q.opts){const q=V.q;if(q.kind==='designate'){for(const o of q.opts)if(o.d&&o.d.seat!=null)g.plates.add(o.d.seat);return g}
    for(const o of q.opts){const d=o.d||{};if(d.u!=null)add(d.u,'opt');else if(d.st!=null&&d.k!=null)addSK(d.st,d.k,'opt')}return g}
  if(sel&&sel.mode==='choose'){const step=nextStep(sel);if(step&&step.board){for(const m of selRemaining(sel))addSK(m[step.board[0]],m[step.board[1]],'tgt')}
    else if(step&&(step.key==='who'||step.key==='to'||step.key==='next')){for(const m of selRemaining(sel)){const v=m[step.key];(Array.isArray(v)?v:[v]).forEach(s=>g.plates.add(s))}}
    for(const t of sel.picked||[]){const sl=G.st[t.s]&&G.st[t.s].w[t.k];if(sl)g.u.set(sl.u,'sel')}return g}
  if(sel&&sel.mode==='multi'){for(const st of V.stands)st.slots.forEach(x=>{if(!x.cut)add(x.u,'tgt')});return g}
  if(!L)return g;
  const own=V.stands.filter(st=>st.mine);const mineSlots=[];own.forEach(st=>st.slots.forEach((x,k)=>mineSlots.push({st:st.i,k,x})));
  if(sel&&sel.mode==='flipown'){for(const m of L.flip)add(m.fu,'flip');return g}
  if(sel&&sel.mode==='dual'){
    if(sel.tg.length){const t0=sel.tg[0];const need=toolN(sel.tool);
      if(sel.tool==='eq5'){}else if(need>sel.tg.length)for(const m of L.plain)if(m.st===t0.st)addSK(m.st,m.ks[0],'tgt');
      for(const t of sel.tg)add(G.st[t.st].w[t.k].u,'sel');
      const full=sel.tool==='eq5'||need<=sel.tg.length;
      if(full){const vs=dualVals(sel).filter(v=>v!==sel.v||!sel.two);const pick=sel.two&&sel.v!=null?vs.filter(v=>v!==sel.v):vs;
        for(const m of mineSlots)if(!m.x.cut&&m.x.v!=null&&!m.x.flip&&pick.includes(m.x.v))add(m.x.u,'val')}
      return g}
    if(sel.v!=null){for(const m of (sel.fu!=null?L.flip:L.plain))if((m.v===sel.v||sel.fu!=null)&&(sel.fu==null||m.fu===sel.fu))addSK(m.st,m.ks[0],'tgt');
      for(const m of mineSlots)if(m.x.v===sel.v&&!m.x.cut)add(m.x.u,'sel');return g}
    if(sel.fu!=null){for(const m of L.flip)if(m.fu===sel.fu)addSK(m.st,m.ks[0],'tgt');add(sel.fu,'sel');return g}
    if(sel.tool||sel.two){for(const m of L.plain)addSK(m.st,m.ks[0],'tgt');return g}}
  // nothing chosen yet: crew wires I can point at, my numbers I can say, my solo cuts, my reveal
  for(const m of L.plain)addSK(m.st,m.ks[0],'tgt');
  const vals=new Set(L.plain.map(m=>m.v)),solos=new Set(L.solo.filter(m=>!m.flip).map(m=>m.v));
  for(const m of mineSlots){const x=m.x;if(x.cut||x.v==null||x.flip)continue;if(solos.has(x.v))add(x.u,'solo');else if(vals.has(x.v))add(x.u,'val')}
  if(L.flip.length||L.solo.some(m=>m.flip))for(const m of mineSlots)if(m.x.flip&&!m.x.cut)add(m.x.u,'flip');
  if(L.other.some(m=>m.a==='reveal'))for(const m of mineSlots)if(!m.x.cut)add(m.x.u,'rev');
  return g}
// ---------- tiles ----------
function tileHTML(x,si,k,mine,g,who){const known=x.v!=null;const col=known?(x.c==='r'?'r':x.c==='y'?'y':x.c==='e'?'e':'b'):'';
  const gk=g.u.get(x.u);let cls='tile '+(mine?'mine':'crew')+(known?' known '+col:' back')+(x.cut?' cut':'')+(x.flip?' flip':'')+(x.x?' xw':'')+(gk&&gk!=='sel'?' glow g-'+gk:'')+(gk==='sel'?' sel':'')+(TBL.hot&&TBL.hot.has(x.u)?' just':'')+(TBL.chg&&TBL.chg.has(x.u)?' chg':'');
  const face=known?(x.c==='r'?'R':x.c==='y'?'Y':x.c==='e'?'E':String(x.v)):(mine&&!x.cut?'?':'');
  const small=known&&x.c!=='b'&&x.s!=null?`<small>${x.c==='e'?'end':esc(String(x.s))}</small>`:'';
  const toks=(x.tok||[]).map(tokInfo).filter(Boolean).slice(0,2).map(t=>`<i class="coin c-${t.c}${t.sp?' said':''}">${esc(t.s)}</i>`).join('');
  const not=(x.not||[]).length?`<em class="nt">≠${esc((x.not||[]).slice(0,3).map(VNm).map(s=>s==='yellow'?'Y':s).join(','))}</em>`:'';
  const lab=(mine?'Your wire ':(who?who+'\u2019s wire ':'Wire '))+LET(k)+(known&&x.v!=null&&(mine||x.cut)?', '+VNm(x.v):'')+(x.cut?', cut':'');
  const attrs=`${TBL.chg&&TBL.chg.has(x.u)?`style="--cg:${TBL.chg.get(x.u)}" `:''}data-s="${si}" data-k="${k}" data-u="${x.u}" aria-label="${esc(lab)}"`;
  const inner=`<span class="f">${esc(face)}</span>${small}${not}${toks}<span class="wr"></span>`;
  return gk&&gk!=='sel'?`<button class="${cls}" ${attrs}>${inner}</button>`:`<div class="${cls}" ${attrs}>${inner}</div>`}
function sideHTML(st){if(!st.side||!st.side.length)return '';return `<span class="side">${st.side.map(t=>`<i class="coin c-${t.mean==='red'?'r':t.t==='y'||t.v==='Y'?'y':'b'}${t.mean==='none'?' no':''}"${t.mean==='red'?` title="Red ${t.v}.5 is on this stand"`:''}>${t.v==='Y'?'Y':esc(t.v)}</i>`).join('')}</span>`}
// review R1 (row 4): every stand is its own framed rack; a seat with two stands labels them "Stand 1" / "Stand 2"; a stand that wraps onto
// more rows shows a return arrow from the end of row 1 to the start of row 2, so it reads as ONE stand, low to high like a line of text
function standHTML(V,st,mine,g,lab,who){return `<div class="stand${mine?' mine':''}${lab?' two':''}" data-st="${st.i}">${lab?`<span class="stl">${lab}</span>`:''}${xHeart(V,st)}${st.slots.map((x,k)=>tileHTML(x,st.i,k,mine,g,who)).join('')}${sideHTML(st)}<i class="rtn" aria-hidden="true"></i></div>`}
function standsHTML(V,sts,mine,g,who){return sts.map((st,j)=>standHTML(V,st,mine,g,sts.length>1?'Stand '+(j+1):'',who)).join('')}
function plateHTML(V,q,mine,g){const cur=!G.over&&curSeat()===q.i;const ox=V.ms.oxygen?`<u class="ox">O₂${q.ox}</u>`:'';const con=q.con&&!V.ms.mole?`<u class="cn${q.conDown?' dn':''}">${esc(q.con)}</u>`:'';
  const gl=g.plates.has(q.i);const star=q.i===G.captain?'<span class="star" title="Foreman">★</span>':'';
  const tool=q.ch&&ITEMS[CHARS[q.ch].item]?`<u class="tl${q.chUsed?' used':''}" style="--ai:var(--a-${CHARS[q.ch].item})" title="${esc(ITEMS[CHARS[q.ch].item].n)}"></u>`:'';
  const tag=gl?'button':'div';
  return `<${tag} class="plate${cur?' cur':''}${gl?' glow g-plate':''}${q.nUncut?'':' out'}${mine?' mine':''}" data-seat="${q.i}" style="--sc:${SEATC[posOf(q.i)%5]}"><i class="pdot"${campFace(q)||(q.ch&&!q.chDown?` style="--ai:var(--a-${q.ch})"`:'')}></i><b>${esc(mine&&modeOf()==='solo'?'You':q.nm)}</b>${star}${q.human?'':ico('robot','pbot')}<em${q.nUncut===1?' class="one"':''}>${q.nUncut}</em>${mine?'':plateHolds(V,q.i)}${tool}${con}${ox}</${tag}>`}
// a miss proves its speaker holds that number: a public fact, shown until one of that number is cut on their stands
function plateHolds(V,s){const cut=v=>V.stands.reduce((n,st)=>n+(st.owner===s?st.slots.filter(x=>x.cut&&x.v===v).length:0),0);
  const vs=[...new Set(V.hist.filter(h=>h.seat===s&&h.kind==='dual'&&!h.ok&&h.v!=null&&cut(h.v)<=(h.done||0)).map(h=>h.v))];return vs.length?`<u class="hld">holds ${vs.map(v=>v==='Y'?'yellow':v==='E'?'an end wire':esc(v)).join(', ')}</u>`:''}
function crewOrder(V){const me=V.seat>=0?V.seat:kitMe();const o=[];for(let j=1;j<G.np;j++)o.push(G.pos.indexOf((posOf(me)+j)%G.np));return V.seat>=0?o:(function(){const a=[];for(let p=0;p<G.np;p++)a.push(G.pos.indexOf(p));return a})()}
// ---------- the fuse ----------
function fuseTotal(){if(G.dial==null)return G.ms.robotFuse?13:0;const M=MISSIONS[G.mission];let st=M.dial==='players'?G.np:M.dial==='players+1'?Math.min(DIAL_MAX,G.np+1):M.dial;if(G.twist&&G.twist.id==='short-fuse')st-=G.twist.param||1;st=Math.max(1,st);UI.fuseMax=Math.max(UI.fuseMax||0,st,G.dial);if(UI.fuseG!==G.seed+':'+G.mission){UI.fuseG=G.seed+':'+G.mission;UI.fuseMax=Math.max(st,G.dial)}return UI.fuseMax}
function fuseHTML(){if(crUp())return crDialHTML();const tot=fuseTotal();if(!tot)return '';const left=G.dial!=null?G.dial:Math.max(0,13-(G.ms.robotFuse?G.ms.robotFuse.at:0));const burnt=Math.max(0,Math.min(tot,tot-left));
  let seg='';for(let i=0;i<tot;i++)seg+=`<i class="${i<burnt?'ash':'rope'}${i===burnt?' next':''}"></i>`;
  return `<div class="fz${left<=1?' danger':''}" data-left="${left}" data-tot="${tot}"><span class="lit">${ico('fuse')}</span><div class="rp">${seg}<b class="spark" style="left:${(burnt/tot*100).toFixed(1)}%"></b></div><svg class="bm" viewBox="0 0 24 24" width="26" height="26">${ICO.bomb}</svg>${G.dial!=null?'<span class="mlc">misses left</span>':''}</div>`}
function trackHTML(V){if(V.validOff)return '';let h='';for(let v=1;v<=12;v++){if(V.blueMax&&v>V.blueMax)break;const done=V.valid.includes(v);h+=`<i class="cn12${done?' done':''}">${done?'✓':v}</i>`}return `<div class="trk">${h}</div>`}
// the wires the crew must cut: reds are not among them (never named, they show themselves at the end), except where the job is to grab the reds
function wires(f){const reds=hasRule(G.mission,'redTriple');return G.st.reduce((a,s)=>a+s.w.filter(x=>(reds||!isRed(x.id))&&(!f||f(x))).length,0)}
function cutCountHTML(V){const tot=wires(),cut=wires(x=>x.cut);return `<div class="cc"><b>${cut}</b>/${tot}</div>`}
function clockHTML(V){const c=timedJob()?clockLeft(V):null;if(!c)return '';return `<div class="clk${c.real<30?' low':''}" id="timerpill">${ico('clock')}<span>${fmt(c.left)}${UI.pause?' ⏸':''}</span></div>`}
// ---------- the felt: gear cards and job chips ----------
function eqMovesFor(V,id){if(V.seat<0||G.over)return [];let ms=[];try{ms=validMoves(V.seat).filter(m=>m.a==='eq'&&m.id===id)}catch(e){}return ms}
function gearHTML(V){let h='';
  if(!noGear())V.eq.forEach((e,i)=>{if(e.down||!e.id){h+=`<div class="eqk lk" data-gx="geard"><b>?</b><span class="en">Face down</span></div>`;return}
    const E=EQUIP[e.id];const ms=e.st==='ready'?eqMovesFor(V,e.id):[];const gl=ms.length>0;const need=E.need===4?'4×':'2×';
    const badge=`<b>${E.v==='Y'?'Y':E.v}</b>`;
    const st=e.st==='locked'?`<i class="lkc">${ico('lock')}</i><span class="nd">cut ${need}${E.v==='Y'?'Y':E.v}</span>`:'';
    const nm=E.n.replace(/ Probe$/,' Pr.');
    const art=` style="--ai:var(--a-${e.id})"`;
    h+=gl?`<button class="eqk art ${e.st} glow g-eq" data-eq="${e.id}"${art} aria-label="${esc(E.n)}">${badge}<span class="en">${esc(nm)}</span></button>`:`<div class="eqk art ${e.st}" data-gx="geard" role="button" tabindex="0"${art} aria-label="${esc(E.n)}, ${e.st}">${badge}<span class="en">${esc(nm)}</span>${st}</div>`});
  const mc=missionCards(V);
  if(mc.numbers.length)h+=`<div class="jc nums" data-gx="missiond" role="button" tabindex="0" aria-label="Number cards">${mc.numbers.map((c,i)=>`<i class="nc${c.done?' dn':''}${mc.sequence&&mc.sequence.at===i?' cur':''}">${esc(c.value)}</i>`).join('')}</div>`;
  for(const c of mc.constraints)if(c.seat==null)h+=`<div class="jc cn" data-gx="missiond" role="button" tabindex="0" aria-label="Rule card"><u>${esc(c.letter)}</u></div>`;
  if(mc.challenges.length)h+=`<div class="jc chl" data-gx="missiond" role="button" tabindex="0" aria-label="Dares">${mc.challenges.map(c=>`<i class="nc${c.done?' dn':''}">${c.n}</i>`).join('')}</div>`;
  const ms=V.ms;
  if(ms.robotPatrol)h+=`<div class="jc rb" data-gx="missiond" role="button" tabindex="0" aria-label="Robot">${ico('robot')}<b>${ms.robotPatrol.at}</b></div>`;
  if(ms.robotLine&&ms.robotLine.line)h+=`<div class="jc rb" data-gx="missiond" role="button" tabindex="0" aria-label="Robot">${ico('robot')}<b>${ms.robotLine.line[ms.robotLine.at]}</b></div>`;
  if(V.robot)h+=`<div class="jc rb" data-gx="missiond" role="button" tabindex="0" aria-label="Robot">${ico('robot')}<b>${V.robot.n}</b></div>`;
  if(ms.oxygen)h+=`<div class="jc ox" data-gx="missiond" role="button" tabindex="0" aria-label="Oxygen">${ico('bubble')}<b>${ms.oxygen.res}</b></div>`;
  if(ms.bunker)h+=`<div class="jc bk" data-gx="missiond" role="button" tabindex="0" aria-label="Bunker floor">${ico('map')}<b>${(ms.bunker.f||0)+1}</b></div>`;
  const M=V.markers||{};if(!V.validOff&&((M.red||[]).length||(M.yel||[]).length))h+=`<div class="jc mk" data-gx="missiond" role="button" tabindex="0" aria-label="Where the red and yellow wires hide">${(M.red||[]).length?'<b class="mkl">Red</b>':''}${(M.red||[]).map(s=>`<i class="mkr r">${esc(s)}</i>`).join('')}${(M.yel||[]).length?'<b class="mkl">Yellow</b>':''}${(M.yel||[]).map(s=>`<i class="mkr y">${esc(s)}</i>`).join('')}</div>`;
  return h+xSheet(V)+(crUp()?crGear(V):'')}
// ---------- the tray: answers that are not wires ----------
function shortOpt(l){let s=String(l||'');s=s.replace(/^Take /,'').replace(/ - .*$/,'').replace(/\s*\(.*\)\s*$/,'');const w=s.split(/\s+/);return w.length>6?w.slice(0,6).join(' ')+'…':s}
function chipLabelOpt(o,q){const d=o.d||{};let m=/hold no (\w+)/.exec(o.l||'');if(m)return 'No '+m[1];m=/^Give token (\w+) to (.+)$/.exec(o.l||'');if(m)return m[1]+' to '+m[2];m=/^(?:Token|Take|Lay a token for|Place)\s+(\w+)$/.exec(o.l||'');if(m)return m[1];if(q.kind==='draftCon'&&d.c&&CONSTRAINTS[d.c])return d.c+' '+CONSTRAINTS[d.c].n;if(q.kind==='bkArrange'&&d.sw){const b=UI.V.ms.bunker;return b.action+' with '+b.sides[d.sw]}return shortOpt(nice(o.l,UI.V))}
function trayItems(V){const items=[];const me=V.seat;if(me<0||G.over||UI.brief||passTo()>=0)return items;if(crUp()){const c=crTray();if(c)return c}const sel=UI.sel;const L=V.legal;
  const grp=(moves,off)=>{const gs={};for(const m of moves){const k=moveKey(m);(gs[k]=gs[k]||[]).push(m)}return Object.keys(gs).map(k=>({k,ms:gs[k],off}))};
  if(V.q&&V.q.who===me&&V.q.opts){const q=V.q;if(q.kind==='designate'||X_ONSHEET[q.kind])return items;
    q.opts.forEach((o,i)=>{const d=o.d||{};if(d.u!=null||(d.st!=null&&d.k!=null))return;items.push({t:'q',i,label:chipLabelOpt(o,q)})});return items}
  if(sel&&sel.mode==='choose'){const step=nextStep(sel);const rem=selRemaining(sel);const m0=sel.opts[0];
    if(step&&step.key&&!(step.key==='who'||step.key==='to'||step.key==='next')){const vals=[...new Set(rem.map(m=>JSON.stringify(m[step.key])))].map(x=>JSON.parse(x));vals.filter(v=>!(step.key==='v'&&v>V.blueMax)).forEach(v=>items.push({t:'param',key:step.key,v,label:paramLabel(step.key,v,m0,V)}))}
    else if(!step&&rem.length>1)rem.forEach((m,i)=>items.push({t:'pick',i,label:shortOpt(nice(describeMove(m),V))}));
    else if(!step&&rem.length===1)items.push({t:'pick',i:0,go:true,mine:1,label:'Use it'});   // one choice left: say what it does and let the player confirm (never a dead end)
    items.push({t:'cancel',label:'✕',mine:1});return items}
  if(sel&&sel.mode==='multi'){items.push({t:'cancel',label:'✕',mine:1});return items}
  if(sel&&sel.mode==='flipown'){items.push({t:'cancel',label:'✕',mine:1});return items}
  if(L&&decider()===me){
    for(const m of L.special)items.push({t:'multi',kind:m.kind,n:m.tg.length,label:multiName(m.kind)});
    for(const g of grp(L.other.filter(m=>m.a!=='reveal'&&m.a!=='eq'&&m.a!=='cup'&&!(noGear()&&m.a==='item')),false))items.push({t:'grp',k:g.k,label:keyName(g.ms[0])});
    const T=L.tools;const toolOn=t=>sel&&sel.tool===t;
    for(const t of ['dd','pt3','eq3','eq5'])if(T[t])items.push({t:'tool',tool:t,on:toolOn(t),label:toolName(t),mine:1});
    for(const t of ['pt10','eq10'])if(T[t])items.push({t:'two',tool:t,on:sel&&sel.two===t,label:toolName(t),mine:1});
    if(sel)items.push({t:'cancel',label:'✕',mine:1})}
  // any-time and rule moves for the waiting seat (claim, snip ...)
  const off=(V.off||[]);if(off.length)off.forEach((m,i)=>{if(m.a!=='shift'&&!(noGear()&&(m.a==='eq'||m.a==='item')))items.push({t:'off',i,label:keyName(m),go:m.a==='claim'||m.a==='snip'})});
  if(!L||decider()!==me){let any=[];try{any=validMoves(me).filter(m=>m.a==='item')}catch(e){}for(const g of grp(any,true))if(!noGear())items.push({t:'grp',k:g.k,off:true,label:keyName(g.ms[0])})}
  else{let any=[];try{any=L.other.filter(m=>m.a==='item')}catch(e){}}
  return items}
function trayHTML(V,items,mineSide){return items.map((it,n)=>{if(!!it.mine!==!!mineSide)return '';const cls='chip'+(mineSide||items.filter(i=>!i.mine).length>3?' sm':'')+(it.t==='cancel'?' x':'')+(it.on?' on':'')+(it.go?' go':'')+(it.t==='q'||it.t==='param'||it.t==='pick'||it.t==='off'||it.t==='grp'||it.t==='multi'?' glow g-chip':'');
  return `<button class="${cls}" data-chip="${n}">${esc(it.label)}</button>`}).join('')}
// what a card does, said on the line before it is used (key = moveKey)
const USE={eq1:'tap the left one of two neighbours that differ',eq2:'tap your wire to trade away',eq4:'tap a blue wire of yours to show its number',eq6:'the fuse goes back one step. Use it?',
  eq8:'tap a number, everybody says if they hold it',eq9:'a wrong guess this turn does no harm. Use it?',eq11:'you skip your cut. Tap who goes next',eq12:'tap the left one of two equal neighbours',
  eq22:'tap a wire whose number stands only once there',eq1111:'tap a crew wire to pull it into your hand','item:sweep':'tap a number, everybody says if they hold it','item:handsets':'tap your wire to trade away'};
function useSay(sel){const m=sel.opts[0],k=sel.key,n=keyName(m);if(k==='eq7'){const st=nextStep(sel),w=[].concat(m.who||[]);return st?n+': tap whose used tool works again':`${n}: ${w.map(s=>UI.V&&s===UI.V.seat?'your':nm(s)+"'s").join(' and ')} used tool works once more. Use it?`}return USE[k]?n+': '+USE[k]:''}
// my crewmate's number fits several of my wires: which one goes
function hitSay(V){const o=V.q.opts,v=cvOf(V,o[0].d.u),s=G.actor>=0?nm(G.actor):'Your crewmate';return v==null?'Which wire is cut?':`${s} hit ${o.length===2?'both':'all '+o.length} your ${v==='Y'?'yellows':v+'s'}: tap the one to cut.`}
// ---------- the status line (8 words or fewer) ----------
function sayText(V){if(!G)return '';if(G.over)return G.over.win?'Defused!':'BOOM!';if(UI.brief)return 'Ready?';const p=passTo();if(p>=0)return 'Pass the phone';
  const me=V.seat,s=decider();
  if(me<0)return s>=0?nm(s)+(G.q?' is choosing':' is thinking'):'Watching the crew';
  if(V.q&&V.q.who===me&&V.q.opts)return ({infoStd:'Tap one of your wires',tagPick:'Tap the wire that gets the token',pickMatch:hitSay(V),swapPick:'Pick a wire to give',designate:'Who must cut?',declare:'Turn a card',infoNeg:'Pick a number you lack',infoFalse:'Tap a wire to give it a false token',lackTag:'Tap one of your wires to tag it',draftCon:'Pick your rule',robotStand:'Which stand?',leakStand:'Which stand?',bkMove:'Where to?'})[V.q.kind]||shortOpt(nice(V.q.title,V));
  const sel=UI.sel;
  if(sel&&sel.mode==='choose'){const st=nextStep(sel);const say=!Object.keys(sel.fixed).length&&useSay(sel);if(say)return say;return st&&st.board?'Tap a glowing wire':st&&(st.key==='who'||st.key==='to'||st.key==='next')?'Tap a player':st?'Pick one':'Use it?'}
  if(sel&&sel.mode==='multi')return sel.n-sel.tg.length>0?`Tap ${sel.n-sel.tg.length} more wire${sel.n-sel.tg.length>1?'s':''}`:'Ready';
  if(sel&&sel.mode==='flipown')return 'Tap your face-down wire';
  if(V.legal&&s===me){
    if(sel&&sel.mode==='dual'){if(sel.tg.length){const need=toolN(sel.tool);if(need>sel.tg.length&&need!==99)return `Tap ${need-sel.tg.length} more wire${need-sel.tg.length>1?'s':''}`;return sel.two&&sel.v!=null?'Pick a second number':'Tap your number'}
      if(sel.v!=null)return 'Tap a glowing wire';if(sel.tool||sel.two)return sel.two?'Tap a wire':'Tap '+toolN(sel.tool)+' wires'}
    if(!V.legal.plain.length&&!V.legal.flip.length&&V.legal.solo.length)return 'Tap your glowing wires';
    return 'Tap a glowing wire'}
  if(s>=0&&s!==me)return isHuman(s)?nm(s)+"'s turn":nm(s)+(G.q?' is choosing':' is thinking');
  if(G.step==='claim')return 'Claim the turn!';if(G.step==='snip')return 'Call it?';return 'Wait a moment'}
// the seat the line and the lit mat belong to: during a caption the one it is about, else the one who acts now
function curSeat(){return Date.now()<TBL.sayT&&TBL.capSeat>=0?TBL.capSeat:decider()}
function setSay(t,hold){const el=document.getElementById('say');if(!el)return;if(hold)TBL.sayT=Date.now()+hold;else if(Date.now()<TBL.sayT)return;
  el.textContent=t;el.className=hold?TBL.cap||'':'';if(!hold)TBL.cap='';const s=G&&!G.over?curSeat():-1;el.style.setProperty('--sc',s>=0?SEATC[posOf(s)%5]:'transparent')}
function toast(t){TBL.capSeat=-1;const w=String(t).split(/\s+/).slice(0,8).join(' ');setSay(w,typeof plRead==='function'?plRead(w):4000);if(typeof plWait==='function')plWait();const l=document.getElementById('live');if(l)l.textContent=t}
// ---------- the whole table ----------
function renderTable(V){if(!G)return;crRender();const tb=document.getElementById('tb');if(!tb)return;if(UI.first)FG.aim(V);
  if(TBL.hot&&!TBL.hotNew&&Date.now()>=TBL.sayT)TBL.hot=null;TBL.hotNew=0;const g=glowInfo(V);TBL.lastG=g;const me=V.seat>=0?V.seat:-1;
  // crew
  const order=crewOrder(V).filter(s=>V.stands.some(st=>st.owner===s));let crew='';const zm=!!TBL.zm&&order.length>0;if(zm)zoomPick(V,g,order);
  const flat={u:new Map(),plates:g.plates};   // a compact crewmate row: its wires are shown, never tappable (the row itself zooms)
  for(const s of order){const q=V.seats[s];const sts=V.stands.filter(st=>st.owner===s).sort((a,b)=>a.i-b.i);const cmp=zm&&s!==UI.zoom;
    crew+=`<div class="sg${curSeat()===s&&!G.over?' cur':''}${q.nUncut?'':' out'}${zm?(cmp?' cmp':' zx'):''}" data-seat="${s}" style="--sc:${SEATC[posOf(s)%5]}"${cmp?` role="button" aria-label="Show ${esc(q.nm)}'s wires"`:''}>${plateHTML(V,q,false,cmp?flat:g)}${standsHTML(V,sts,false,cmp?flat:g,q.nm)}</div>`}
  // mine
  let mine='';if(me>=0){const sts=V.stands.filter(st=>st.owner===me).sort((a,b)=>a.i-b.i);const q=V.seats[me];
    const T=V.legal?V.legal.tools:{};const toolBtns=[];
    mine=`<div class="sg me${curSeat()===me&&!G.over?' cur':''}" style="--sc:${SEATC[posOf(me)%5]}"><div class="mh">${plateHTML(V,q,true,g)}@@MC@@</div>${standsHTML(V,sts,true,g)}</div>`}
  const items=trayItems(V);TBL.items=items;mine=mine.replace('@@MC@@',(UI.sel&&UI.sel.mode==='choose'?'':noteBtn())+trayHTML(V,items,true));
  const set=(id,h,sig)=>{const el=document.getElementById(id);if(!el)return el;if(sig===undefined)sig=h;if(el._s!==sig){el._s=sig;el.innerHTML=h}return el};
  set('fuse',fuseHTML(),fuseHTML());set('cutc',cutCountHTML(V));set('track',trackHTML(V));set('clk',clockHTML(V));
  set('gear',gearHTML(V));set('crew',crew+'<div class="mcue" aria-hidden="true"><span>&#9662; more wires below</span></div>');set('mine',mine);
  const trh=xBunkerMap(V)+trayHTML(V,items,false);const tr=set('tray',trh);tr.classList.toggle('on',trh.length>0);
  tb.classList.toggle('over',!!G.over);tb.classList.toggle('pick',!!UI.sel||!!(V.q&&V.q.who===me));tb.classList.toggle('learn',G.mission<=3||!!UI.coach||!!UI.tut);tb.classList.toggle('up',!!G.up);tb.classList.toggle('mineon',!!mine);tb.classList.toggle('dng',G.dial!=null&&G.dial<=1&&!G.over);
  setSay(sayText(V));
  renderOverlays(V);
  layoutTable();flushFx();placeGhost(V);if(UI.first)FG.ring();
  clearTimeout(TBL.lt);TBL.lt=setTimeout(()=>{try{layoutTable()}catch(e){}},320)}
// ---------- short portrait screens (< 600 px tall): one crewmate zoomed to full-size wires, the others as compact rows ----------
// The zoomed crewmate follows the move: when what glows changes and the zoomed one has nothing to tap, the zoom moves to the
// crewmate of the suggested move (or the one with the most glowing wires). A tap on a compact row zooms that crewmate.
function seatOfU(u){for(const st of UI.V.stands)if(st.slots.some(x=>x.u===u))return st.owner;return null}
function zoomPick(V,g,order){const cnt={};for(const s of order){let n=0;for(const st of V.stands)if(st.owner===s)for(const x of st.slots)if(g.u.has(x.u))n++;cnt[s]=n}
  const hot=order.filter(s=>cnt[s]>0);const sel=UI.sel;const key=hot.join(',')+'|'+G.logN+'|'+decider()+'|'+(G.q?G.q.kind:'')+'|'+(sel?sel.mode+':'+sel.v+':'+(sel.tg||[]).length+':'+sel.tool:'');
  if(!order.includes(UI.zoom))UI.zoom=null;
  if(key!==TBL.zkey){TBL.zkey=key;if(hot.length&&!hot.includes(UI.zoom)){let pref=null;
    try{const p=ghostPlan(V);if(p&&p.u!=null)pref=seatOfU(p.u)}catch(e){}
    if(pref==null||!hot.includes(pref))try{const W=wwk(V);const m=W&&W.suggestion&&W.suggestion.m;if(m&&m.st!=null)pref=ownerOf(m.st)}catch(e){}
    UI.zoom=hot.includes(pref)?pref:hot.slice().sort((a,b)=>cnt[b]-cnt[a])[0]}}
  if(TBL.zfix!=null&&order.includes(TBL.zfix))UI.zoom=TBL.zfix;TBL.zfix=null;   // the first game points at a wire of this crewmate
  if(UI.zoom==null)UI.zoom=hot.length?hot[0]:order[0]}
// the zoom hint holds the message line only until the next tap, so the tap's own explanation (e.g. on a red wire) is never hidden
document.addEventListener('pointerdown',()=>{TBL.tapAt=Date.now();if(TBL.zhintT&&TBL.sayT===TBL.zhintT)TBL.sayT=0;TBL.zhintT=0},true);
function zoomTo(s){if(UI.zoom===s)return;UI.zoom=s;lsSet('sf_zhint',1);sfx('click');const el=document.getElementById('crew');if(el)el._s=null;renderTable(UI.V)}
document.addEventListener('click',e=>{const s=e.target.closest&&e.target.closest('#crew.zm .sg.cmp');if(!s||e.target.closest('.plate.glow'))return;e.stopPropagation();e.preventDefault();zoomTo(+s.dataset.seat)},true);
// lays out the compact rows and the zoomed crewmate; returns false when it cannot fit (the crew area then scrolls)
function zoomLayout(tb,crew,mine,tm){tb.classList.add('zm');crew.classList.add('zm');crew.classList.remove('rowy','scroll');
  if(tm<52)mine.style.setProperty('--th',Math.max(TMIN,tm)+'px');   // zoom: my wires square below 52 px (a 44 px wire is 44x44), the crew gets the rows saved
  balance(mine,tm,4,mine.querySelector('.stand.two')?28:0);
  const cw=crew.clientWidth-12;const sgs=[...crew.querySelectorAll('.sg')];
  for(const s of sgs.filter(x=>x.classList.contains('cmp'))){const n=s.querySelectorAll('.tile').length,ns=s.querySelectorAll('.stand').length;const pw=s.querySelector('.plate').offsetWidth;const avail=cw-pw-30-(ns-1)*6;
    // 32 px tiles, on two lines when one line is too narrow; the smallest chips only when the table has no room for that
    const one=Math.floor((avail+2)/Math.max(1,n))-2,roomy=!TBL.chips;let tw=Math.min(36,one),th=32;if(roomy&&one<29)tw=Math.min(36,Math.floor((avail+2)/Math.ceil(n/2))-2);
    if(!roomy){tw=Math.min(28,Math.max(20,one));th=one>=20?30:24}
    s.style.setProperty('--tw',tw+'px');s.style.setProperty('--th',th+'px');
    if(!(roomy&&one<29))for(let i=0;i<3&&tw>20&&s.querySelector('.stand').offsetHeight>th+8;i++)s.style.setProperty('--tw',(--tw)+'px')}   // one line meant one line: never a single wire left over
  const zx=sgs.find(x=>x.classList.contains('zx'));let tw=TMINW;
  // rows still too tall: tight rows (shorter plate and row) so every plate stays inside the crew area, clear of my stand
  const tighten=()=>{if(crew.classList.contains('tight'))return;crew.classList.add('tight');for(const s of sgs.filter(x=>x.classList.contains('cmp')))s.style.setProperty('--th',(parseInt(s.style.getPropertyValue('--th'))>24?24:20)+'px')};
  const fits=()=>crew.scrollHeight<=crew.clientHeight+1;
  if(zx){const two=zx.querySelectorAll('.stand').length>1;const side=zx.querySelector('.plate').offsetHeight>zx.querySelector('.plate').offsetWidth,pw=side?zx.querySelector('.plate').offsetWidth+4:0;
    // the zoomed crewmate's wires: square below 52 px, so 44 px wires fit before anything shrinks
    const fitZ=lo=>{for(tw=54;tw>=lo;tw--){zx.style.setProperty('--tw',tw+'px');zx.style.setProperty('--th',(tw<52?Math.max(TMIN,tw):tileH(tw,1.3))+'px');balance(zx,tw,3,pw+(two?28:0));if(fits())return true}tw=lo;return false};
    // 44 px wires first; then tight compact rows; only then smaller wires (very short screens)
    if(!fitZ(44)&&!TBL.chips){TBL.chips=1;try{return zoomLayout(tb,crew,mine,tm)}finally{TBL.chips=0}}
    if(!fits()){tighten();if(!fitZ(44))fitZ(22)}}
  if(!fits())tighten();
  if(!TBL.zhint&&sgs.length>1&&!lsGet('sf_zhint',0)){TBL.zhint=1;lsSet('sf_zhint',1);const t0=Date.now();setTimeout(()=>{if((TBL.tapAt||0)>t0||(UI.V&&decider()===UI.V.seat))return;toast('Tap a crewmate to see their wires');TBL.zhintT=TBL.sayT},400)}
  return {tw,fit:crew.scrollHeight<=crew.clientHeight+1}}
const RACK={rg:2,lb:20};   // extra px: the gap between wrapped rows and the label above each of two stands (board.css; phones put it in a side gutter)
// tile sizes: as large as fit; stands wrap to more rows rather than shrink below a thumb
function fitSize(counts,W,H,o){const g=o.gap;const ratio=o.ratio;let best=null;
  for(let tw=o.max;tw>=o.min;tw--){const cols=Math.max(1,Math.floor((W+g)/(tw+g)));const th=tileH(tw,ratio);let h=0,rows=0;
    for(const grp of counts){h+=o.plate+o.seatGap;for(const n of grp){const r=Math.ceil(Math.max(1,n)/cols);rows+=r;h+=r*(th+g)+(r-1)*RACK.rg+(grp.length>1?RACK.lb:0)}}
    if(h>H+1)continue;if(!best)best={tw,rows};else if(tw>=best.tw-4&&rows<best.rows)best={tw,rows}}
  return best?best.tw:o.min}
// every wire is a thumb target: never under 44x44 (crowded jobs scroll the crew area instead of shrinking it)
const TMIN=44,TMINW=30;
// my own wires: never under 44 px wide on screens 600 px tall or more (they wrap to more rows instead); only very short screens
// (375x553 Safari with bars) fall back to 30 px, where four rows of 44 px wires would leave the crew no room
function mineMinW(){return window.innerHeight>=600?44:TMINW}   // also the crew's floor: below it the crew zooms (or scrolls)
function tileH(tw,ratio){if(tw<48)return TMIN;return Math.max(TMIN,Math.round(tw*(tw<52?Math.min(ratio,1.12):ratio)))}
function balance(root,tw,g,gut){root.querySelectorAll('.stand').forEach(st=>{const n=st.querySelectorAll('.tile').length;let side=st.querySelector('.side');if(side&&getComputedStyle(side).position==='absolute')side=null;const W=(st.parentNode.clientWidth||st.clientWidth)-(gut||0);const maxc=Math.max(1,Math.floor((W+g)/(tw+g)));const rows=Math.ceil(n/maxc);const cols=Math.max(1,Math.ceil(n/Math.max(1,rows)));st.style.maxWidth=(cols*(tw+g)+(side?44:0))+'px';st.classList.toggle('wrapd',rows>1)})}
function layoutTable(){const tb=document.getElementById('tb');if(!tb||!G)return;const W=tb.clientWidth,H=tb.clientHeight;if(W<50||H<50)return;
  const crew=document.getElementById('crew'),mine=document.getElementById('mine'),felt=document.getElementById('felt'),gear=document.getElementById('gear');
  document.documentElement.classList.toggle('short',window.innerHeight<640);tb.classList.remove('zm');crew.classList.remove('zm','tight');crew.querySelectorAll('.sg').forEach(x=>{x.style.removeProperty('--tw');x.style.removeProperty('--th')});
  const land=W>H*1.15&&W>=600;mine.classList.remove('mrow');const big=W>=900&&H>=700;tb.classList.toggle('land',land);
  let plateH=38;const phone=W<600;tb.classList.toggle('gut',phone);RACK.lb=phone?0:20;const gutM=phone&&mine.querySelector('.stand.two')?28:0,gutC=phone&&crew.querySelector('.stand.two')?28:0;
  const cs=[...crew.querySelectorAll('.sg')].map(s=>[...s.querySelectorAll('.stand')].map(st=>st.querySelectorAll('.tile').length));
  const ms=[...mine.querySelectorAll('.stand')].map(st=>st.querySelectorAll('.tile').length);
  const used0=[...tb.children].filter(e=>e!==felt&&e!==mine&&getComputedStyle(e).position!=='absolute'&&!e.hidden).reduce((a,e)=>a+e.offsetHeight,0);
  const huge=W>=1500&&H>=850,duo=land&&cs.length>(huge?2:1);   // a big screen keeps the table together (law 1): crewmates stacked up to two, seven wires a row, everything within a hand's width of the line
  const gh=gear.offsetHeight,cw=huge?(duo?1190:600):W-16-gutC;const maxM=huge?84:big?92:land?52:60;
  const CMIN=mineMinW();const crewFit=ch=>{if(duo){const half=Math.ceil(cs.length/2);return Math.min(fitSize(cs.slice(0,half),(cw-10)/2,ch,{gap:3,ratio:1.3,min:CMIN,max:huge?84:big?88:54,plate:plateH,seatGap:13}),fitSize(cs.slice(half),(cw-10)/2,ch,{gap:3,ratio:1.3,min:CMIN,max:huge?84:big?88:54,plate:plateH,seatGap:13}))}
    return fitSize(cs,cw,ch,{gap:3,ratio:1.3,min:CMIN,max:huge?84:big?88:land?54:56,plate:plateH,seatGap:13})};
  const setMine=tw=>{mine.style.setProperty('--tw',tw+'px');mine.style.setProperty('--th',tileH(tw,1.32)+'px');balance(mine,tw,4,gutM)};
  let tm=0,t1=0;crew.classList.toggle('two',duo);
  if(ms.length){mine.style.maxHeight='';mine.style.overflow='';
    // my stand first, as big as it can be while the crew keeps a tile a thumb can still tap
    const capC=Math.min(52,crewFit(1e4));const MINEW=mineMinW();let pick=MINEW;
    for(let tw=maxM;tw>=MINEW;tw-=2){setMine(tw);const hm=mine.offsetHeight;const ch=H-used0-hm-gh;if(hm>H*(land?.5:.29))continue;const c=crewFit(ch);if(c>=capC){pick=tw;break}pick=tw}
    setMine(pick);tm=pick}
  const used=used0+(ms.length?mine.offsetHeight:0);
  const ch=Math.max(40,H-used-gh);t1=crewFit(ch);
  for(let i=0;i<60;i++){crew.style.setProperty('--tw',t1+'px');crew.style.setProperty('--th',tileH(t1,1.3)+'px');balance(crew,t1,3,gutC);if(crew.scrollHeight<=crew.clientHeight+1||t1<=CMIN)break;t1-=1}
  // before scrolling: crew rows put each name plate beside its wires (one plate height saved per seat)
  crew.classList.remove('rowy');
  if(!TBL.relaid&&!land&&crew.scrollHeight>crew.clientHeight+1){const sh0=crew.scrollHeight,t0=t1;crew.classList.add('rowy');plateH=0;t1=crewFit(ch);
    for(let i=0;i<60;i++){crew.style.setProperty('--tw',t1+'px');crew.style.setProperty('--th',tileH(t1,1.3)+'px');balance(crew,t1,3,gutC);if(crew.scrollHeight<=crew.clientHeight+1||t1<=CMIN)break;t1-=1}
    plateH=38;if(crew.scrollHeight>=sh0){crew.classList.remove('rowy');t1=t0;crew.style.setProperty('--tw',t1+'px');crew.style.setProperty('--th',tileH(t1,1.3)+'px');balance(crew,t1,3,gutC)}}
  // still too tall at the smallest (44px) crew tile, short landscape: my name plate moves beside my stand; after that the crew area scrolls (never a wire under 44px)
  if(ms.length&&land&&crew.scrollHeight>crew.clientHeight+1){mine.classList.add('mrow');setMine(tm);balance(crew,t1,3,gutC)}
  const crowd=crew.scrollHeight>crew.clientHeight+1;crew.classList.toggle('scroll',crowd);
  const atEnd=()=>crew.classList.toggle('end',crew.scrollTop+crew.clientHeight>=crew.scrollHeight-2);atEnd();if(!crew._sl){crew._sl=1;crew.addEventListener('scroll',atEnd,{passive:true})}
  if((crowd||t1<TMINW+4)&&!gear.classList.contains('mini')&&gear.offsetHeight>30&&!TBL.relaid){TBL.relaid=1;gear.classList.add('mini');layoutTable();TBL.relaid=0;return}
  if(!crowd&&t1>=TMINW+12&&gear.classList.contains('mini')&&!TBL.relaid&&!window.TBL_FORCEMINI){TBL.relaid=1;gear.classList.remove('mini');layoutTable();TBL.relaid=0;return}
  // portrait screen (any height) and the crew still does not fit at 44 px wires: compact rows + one zoomed crewmate
  const zmOn=!land&&crowd&&crew.querySelectorAll('.sg').length>0;
  if(zmOn!==!!TBL.zm&&!TBL.zrr){TBL.zm=zmOn;TBL.zrr=1;try{crew._s=null;renderTable(UI.V)}finally{TBL.zrr=0}return}
  if(zmOn){const z=zoomLayout(tb,crew,mine,tm);t1=z.tw;crew.classList.toggle('scroll',!z.fit);atEnd()}
  crew.classList.toggle('tn',t1<30);mine.classList.toggle('tn',tm<30);
  TBL.lay={W,H,tw:t1,tm,zm:zmOn};
  placeGhost(UI.V)}
// the rule that ends a job at once, and where the reds may hide (public: the markers on the board)
function redRule(V){const M=V.markers||{},at=(M.red||[]).map(String);if(G.ms.fakeRed)return `<p class="bred"><b>Every ${G.ms.fakeRed} counts as red: point at one and the bomb explodes at once.</b></p>`;if(!M.redN&&!at.length)return '';const n=M.redN||0,l=at.length>1?at.slice(0,-1).join(', ')+' or '+at[at.length-1]:at[0];
  return `<p class="bred"><b>Never point at a red wire: the bomb explodes at once.</b>${at.length?` ${n===1?'One red is':n+' reds are'} in play, at ${at.length===n&&n>1?at.slice(0,-1).join(', ')+' and '+at[n-1]:l}.`:''}</p>`}
// ---------- overlays: briefing, pass-the-phone, the end ----------
function renderOverlays(V){const ov=document.getElementById('over'),cv=document.getElementById('cover');if(!ov||!cv)return;if(crUp()&&(UI.brief||G.over))return crCards(V,ov,cv);
  const p=G.over?-1:passTo();
  if(UI.brief&&!G.over){const n=G.mission,M=MISSIONS[n];const chips=ruleChips(n).slice(0,4);cv.hidden=false;
    const h=`<div class="card2 briefc"><div class="bn">${n}</div><div class="bvil" aria-hidden="true"></div><h2>Goal</h2><p class="bgoal">Cut all ${wires()} wires before the fuse (${G.dial==null?'timer':G.dial+(G.dial===1?' step':' steps')}) runs out.</p>${redRule(V)}<ul class="bpts"><li>Match a crew wire. Both wires are cut.</li><li>Wrong guess. The fuse burns one step.</li><li>Hold all of a number? Cut them alone.</li></ul>${chips.map(c=>`<p class="brule">${ico(c[0])}<b>${esc(c[1])}</b>: ${esc(c[2]||'')}</p>`).join('')}${n===1?'<p class="blg">Warm-up job: try a match, a solo cut and your Twin Probe.</p>':''}<p class="blg"><span class="star">★</span> = foreman, goes first. ${(()=>{const me=V.seat>=0?V.seats[V.seat]:null;const it=me&&me.ch&&CHARS[me.ch]&&ITEMS[CHARS[me.ch].item];return it?`<u class="tl" style="--ai:var(--a-${CHARS[me.ch].item})"></u> = your ${esc(it.n)}, once per job. `:''})()}Tap a name for help.</p><p class="bjob">Job ${n}: ${esc(M.nm)}</p>${JOBTIP[n]?`<p class="btip"><b>Tip</b> ${esc(JOBTIP[n])}</p>`:''}<p class="bstar">&#10003; Clean job: ${missCap(cleanCap(n))}</p><button class="big go" data-a="briefok">Go</button></div>`;if(cv._s!==h){cv._s=h;cv.innerHTML=paintHTML(h)}}
  else if(p>=0){cv.hidden=false;const h=`<div class="card2 pass"><h2>${esc(nm(p))}</h2><button class="big go" data-a="take" data-seat="${p}">${ico('eye')}I am ${esc(nm(p))}</button></div>`;if(cv._s!==h){cv._s=h;cv.innerHTML=h}}
  else{cv.hidden=true;cv._s=''}
  if(G.over){if(UI.first||UI.camp&&UI.campShown){ov.hidden=true}else{ov.hidden=false;const w=!!G.over.win;const next=jobStep(G.mission,1);const why=w?'':overWhy(G.over.why,G.over.by,V);const crewBlame=!w&&blameCrew(G.over.why,G.over.by,V);
    const h=`<div class="card2 end ${w?'win':'lose'}"><div class="endart" aria-hidden="true"></div><h2>${w?'DEFUSED!':'BOOM!'}</h2>${why?`<p>${esc(why+lastMissSay(G.over,V))}</p>`:''}<p class="endline">${esc(UI.coach?(w?STORY.coach.winText:STORY.coach.loseText):(crewBlame?crewBlame:(w?STORY.quick.win:STORY.quick.lose)[G.mission%3]))}</p>${job1Check()}${!UI.coach&&w?`<p class="endstar ${(G.stats.miss||0)<=cleanCap(G.mission)?'got':''}">${(G.stats.miss||0)<=cleanCap(G.mission)?'&#10003; Clean job!':'Clean job needs '+missCap(cleanCap(G.mission))+'. Try again?'}</p>`:''}<p class="endstat">${G.stats.turns||G.turn} turns · ${G.stats.miss||0} miss${(G.stats.miss||0)===1?'':'es'} · ${wires(q=>q.cut)}/${wires()} wires cut</p>${UI.coach?`<div class="row"><button class="big go" data-ce="${UI.coach.pro?'chapter':'play'}">${ico('play')}${UI.coach.pro?'Start chapter 1':'Play a real game'}</button><button class="big" data-ce="again">${ico('flip')}Play it again</button></div>`:isClient()?'<p>Wait for the host</p>':`<div class="row">${w&&next&&!UI.camp?`<button class="big go" data-a="next">${ico('fwd')}Next job</button>`:''}<button class="big${w&&next&&!UI.camp?'':' go'}" data-a="again">${ico('flip')}Again</button><button class="big" data-a="board">${ico('map')}Jobs</button></div>`}</div>`;
    if(ov._s!==h){ov._s=h;ov.innerHTML=h}}}
  else{ov.hidden=true;ov._s=''}}
function paintHTML(h){return h}
// pacing: a coach tip for the first jobs, and a clean-job goal (few misses) that gives every job a second thing to aim for
const JOBTIP={71:'You may only point at the stand with the heart.',68:'The fuse must not go back past its start: burn a step first.',69:'Look which rows your numbers would open next.',70:'Link pairs that you and the crew hold or have shown.',67:'A red coin 2 is red 2.5: it sits between the 2s and the 3s of that stand.',2:'Yellows match only yellow. Guess a yellow only if you hold one.',
  3:'One red is in play. Point only where a token or count is sure.',4:'Big job: cut sure pairs and solos first, guess last.'};
function missCap(c){return c?`at most ${c} miss${c>1?'es':''}`:'no misses'}
function cleanCap(n){return n<=1?0:n<=4?1:2}
// the loss line names who did it: a crewmate's red is theirs, never the player's
function redBy(w,by){return /pointed at|probe pointed|called red/.test(w)&&by!=null&&G.seats[by]?by:null}
function overWhy(w,by,V){w=String(w||'');if(/end wire/.test(w))return (V&&V.seat===by?'You':G.seats[by]?G.seats[by].nm:'Someone')+' said a wrong number at an end wire';if(/turned back/.test(w))return 'The fuse was turned back past its start';if(/fuse burnt/.test(w))return 'The fuse ran out';const s=redBy(w,by);
  if(s!=null){const me=V&&V.seat===s;const nmS=me?'You':G.seats[s].nm;return nmS+(/called red/.test(w)?' called red on a wire that was not red':' cut a red wire')}
  if(/red/i.test(w))return 'A red wire was cut';w=w.replace(/\s*\(.*\)\s*$/,'');return w.charAt(0).toUpperCase()+w.slice(1)}
function lastMissSay(o,V){const l=o&&o.last;return l?`. ${V.seat===l.seat?'Your':G.seats[l.seat].nm+"'s"} ${VNm(l.v)} was wrong.`:''}
function blameCrew(w,by,V){const last=G.over&&G.over.last;if(/fuse burnt/.test(String(w||''))&&G.stats.miss&&G.seats.some(q=>q.human)&&!(last&&G.seats[last.seat].human)&&!G.hist.some(h=>h.ok===0&&G.seats[h.seat].human))return `None of the misses were yours. ${[...new Set(G.hist.filter(h=>h.ok===0).concat(last?[last]:[]).map(h=>nm(h.seat)))].join(' and ')} had no sure cut left and had to guess. Go again.`;
  const s=redBy(String(w||''),by);if(s==null||(V&&V.seat===s))return '';const q=G.seats[s];return q.human?`${q.nm} took that risk. Go again together.`:`${q.nm} took a risky guess. Not your fault. Go again.`}
// ---------- effects ----------
// diffFx() queues effects; they are played right after the DOM was rebuilt
function fx(name,arg){TBL.fxq.push([name,arg])}
// a crowded crew area scrolls: bring a wire someone acts on into view
function seen(el){const c=el&&el.closest('#crew.scroll');if(!c)return;const r=el.getBoundingClientRect(),b=c.getBoundingClientRect();if(r.top<b.top||r.bottom>b.bottom)c.scrollTop+=r.top<b.top?r.top-b.top-6:r.bottom-b.bottom+6}
function tileEl(u){return document.querySelector(`#tb .tile[data-u="${u}"]`)}
function sparks(el,n,col){const f=document.getElementById('fx'),tb=document.getElementById('tb');if(!el||!f||!tb)return;const r=el.getBoundingClientRect(),b=tb.getBoundingClientRect();
  for(let i=0;i<n;i++){const s=document.createElement('i');s.className='sp';const a=Math.random()*Math.PI*2,d=22+Math.random()*34;s.style.cssText=`left:${r.left-b.left+r.width/2}px;top:${r.top-b.top+r.height/2}px;--dx:${Math.cos(a)*d}px;--dy:${Math.sin(a)*d-10}px;background:${col||'#ffc928'}`;f.appendChild(s);setTimeout(()=>s.remove(),800)}}
function pop(el,txt,cls){const f=document.getElementById('fx'),tb=document.getElementById('tb');if(!el||!f||!tb)return;const r=el.getBoundingClientRect(),b=tb.getBoundingClientRect();const p=document.createElement('div');p.className='pop '+(cls||'');p.textContent=txt;
  p.style.left=Math.max(30,Math.min(b.width-30,r.left-b.left+r.width/2))+'px';p.style.top=Math.max(20,r.top-b.top+r.height/2)+'px';f.appendChild(p);setTimeout(()=>p.remove(),1100)}
// 3D sprites (rendered from the full-detail models): pliers snip at a cut wire, the bomb wobbles on a miss and swells on the boom
const SPG={};   // owner bomb/pliers .glb models drawn once to a sprite (gx-glbsprite.js); models/<name>@512.webp stays the fallback
['bomb','pliers'].forEach(n=>{try{GXSPR.use('models/'+n,{size:256,pitch:.4}).then(u=>{if(u)SPG[n]=u})}catch(e){}});
function sprite3(name,cls,cx,cy,size,ms){if(LOWGFX)return;const f=document.getElementById('fx');if(!f)return;const i=document.createElement('img');i.className='s3 '+cls;i.alt='';i.decoding='async';i.src=SPG[name]||'models/'+name+(size<=300?'@512':'')+'.webp';
  i.style.cssText=`left:${cx-size/2}px;top:${cy-size/2}px;width:${size}px;height:${size}px`;i.onerror=()=>i.remove();f.appendChild(i);setTimeout(()=>i.remove(),ms)}
function centerOf(el){const tb=document.getElementById('tb');if(!el||!tb)return null;const r=el.getBoundingClientRect(),b=tb.getBoundingClientRect();return{x:r.left-b.left+r.width/2,y:r.top-b.top+r.height/2,w:b.width,h:b.height}}
function flushFx(){const q=TBL.fxq;TBL.fxq=[];if(!ANIM||!q.length)return;const tb=document.getElementById('tb');
  for(const [name,arg] of q){try{
    if(name==='cut'){const el=tileEl(arg);if(el){el.classList.add('snap');setTimeout(()=>el&&el.classList.remove('snap'),1000);sparks(el,9,'#ffe066');{const c=centerOf(el);if(c&&(!TBL.plAt||Date.now()-TBL.plAt>400)){TBL.plAt=Date.now();sprite3('pliers','pl',c.x,c.y-8,110,700)}}}}
    else if(name==='miss'){const el=arg!=null?tileEl(arg):null;if(el){el.classList.add('buzz');setTimeout(()=>el.classList.remove('buzz'),800);sparks(el,6,'#ff7a3a')}
      const fz=document.querySelector('#fuse .fz');if(fz){fz.classList.add('burn');setTimeout(()=>fz.classList.remove('burn'),1200);const sp=fz.querySelector('.spark');if(sp)sparks(sp,14,'#ff9a3a')}{const c=centerOf(document.getElementById('tb'));if(c){const f=centerOf(document.querySelector('#fuse .bm'));if(f)sprite3('bomb','bw',f.x,f.y,62,1000)}}}
    else if(name==='phew'){const fz=document.querySelector('#fuse .fz');if(fz){fz.classList.add('phew');setTimeout(()=>fz.classList.remove('phew'),1200);pop(fz,'PHEW!','good')}}
    else if(name==='win'){tb.classList.add('winfx');setTimeout(()=>tb.classList.remove('winfx'),2500);document.querySelectorAll('#tb .tile.known').forEach((e,i)=>{if(i%3===0)sparks(e,2,'#8cf06a')})}
    else if(name==='boom'){tb.classList.add('boomfx');setTimeout(()=>tb.classList.remove('boomfx'),2500);const el=arg!=null?tileEl(arg):document.querySelector('#fuse .spark');if(el)sparks(el,26,'#ff5a1f');{const c=centerOf(document.getElementById('tb'));if(c)sprite3('bomb','bb',c.w/2,c.h*.42,Math.min(c.w*.8,c.h*.5,420),2300)}}
    else if(name==='coin'){const el=document.querySelector('#track .cn12.done:last-child');if(el){el.classList.add('flipc');setTimeout(()=>el.classList.remove('flipc'),900)}}
  }catch(e){console.error(e)}}}
// a teammate's move is announced before it happens: a caption, the pointed wire ringed, and the number flying there from the teammate's name.
// Returns how long the step is on show (ms); 0 = nothing to announce.
function announce(m,seat){if(!ANIM||!m)return 0;const n=nm(seat);let t='';
  if(m.a==='dual'){const ow=ownerOf(m.st),me=UI.V&&UI.V.seat===ow;
    if(TBL.zm&&!me&&UI.zoom!==ow&&ow!==seat){UI.zoom=ow;const c=document.getElementById('crew');if(c)c._s=null;renderTable(UI.V)}
    const vv=m.v===undefined?'?':VNm(m.v)+(m.v2!=null?' or '+VNm(m.v2):'');
    const whose=me?'your':ow===seat?'their own':nm(ow)+"'s";
    const risk=UI.why!==false&&typeof AILAST==='object'&&AILAST&&AILAST.p<.9?`${n} has no sure cut and must guess. `:'';   // his risk is said before he takes it
    t=risk+(m.ks.length>1?`${n} tests ${m.ks.length} of ${whose} wires for ${vv}: one hit is enough.`:`${n} ${signs()?'signs':'says'} ${vv} at ${whose} wire${UI.why===false?'':': '+factWhy(UI.V,m.st,m.ks[0],m.v)}.`)}
  else if(m.a==='solo')t=`${n} holds every ${VNm(m.v)} that is left, so ${n} cuts them.`;
  else if(m.a==='eq'||m.a==='item')t=`${n} uses ${keyName(m)}${usedOn(m)}.`;
  if(!t)return 0;const ms=Math.max(1800/(UI.speed||1),plRead(t)*.8);
  if(!UI.tut){TBL.cap='';TBL.capSeat=seat;setSay(t,ms);const l=document.getElementById('live');if(l)l.textContent=t}
  if(m.a!=='dual')return ms;
  const f=G.st[m.st]&&G.st[m.st].w[m.ks[0]];const el=f&&tileEl(f.u),fe=document.getElementById('fx'),tb=document.getElementById('tb');if(!el||!fe||!tb)return ms;
  m.ks.forEach(k=>{const w=G.st[m.st].w[k],e2=w&&tileEl(w.u);if(e2){seen(e2);e2.classList.add('aim');setTimeout(()=>e2.classList.remove('aim'),ms)}});
  const old=fe.querySelector('.say');if(old)old.remove();const r=el.getBoundingClientRect(),b=tb.getBoundingClientRect();const d=document.createElement('div');d.className='say';d.style.setProperty('--sc',SEATC[posOf(seat)%5]);
  d.innerHTML=`<b>${esc(m.v===undefined?'?':VN(m.v)+(m.v2!=null?'/'+VN(m.v2):''))}?</b>`;const x=Math.max(34,Math.min(b.width-34,r.left-b.left+r.width/2)),y=Math.max(40,r.top-b.top-4);d.style.left=x+'px';d.style.top=y+'px';fe.appendChild(d);
  const pl=document.querySelector(`#tb .plate[data-seat="${seat}"]`);if(pl&&d.animate&&!matchMedia('(prefers-reduced-motion:reduce)').matches){const q=pl.getBoundingClientRect();
    d.animate([{transform:`translate(calc(-50% + ${q.left-b.left+q.width/2-x}px),calc(-100% + ${q.top-b.top+q.height-y}px))`},{transform:'translate(-50%,-100%)'}],{duration:Math.min(700,ms*.4),easing:'cubic-bezier(.2,.8,.2,1)'})}
  setTimeout(()=>d.remove(),ms);sfx('select');return ms}
// what a card is pointed at, for the caption (public once used: the token or tag lies on those wires)
function usedOn(m){if((m.id==='eq1'||m.id==='eq12')&&m.s!=null)return ` on wires ${LET(m.k)} and ${LET(m.k+1)}`;
  if(m.id==='eq4'&&m.s!=null)return ` on wire ${LET(m.k)}: it is ${VNm(cv(G.st[m.s].w[m.k].id))}`;return m.v!=null?' for '+VNm(m.v):''}
// ---------- the ghost finger: shows the very first move ----------
function ghostPlan(V){if(!UI.ghost||G.over||UI.brief||passTo()>=0||V.seat<0)return null;const me=V.seat;
  if(V.q&&V.q.who===me&&V.q.kind==='infoStd'&&UI.ghost.info){const o=V.q.opts.slice().sort((a,b)=>{const cA=heldCount(V,cvOf(V,a.d.u)),cB=heldCount(V,cvOf(V,b.d.u));return cA-cB})[0];if(o)return {kind:'tap',u:o.d.u}}
  if(V.legal&&decider()===me&&!UI.sel&&UI.ghost.turn){const W=wwk(V);const m=W&&W.suggestion&&W.suggestion.m;if(!m)return null;
    if(m.a==='dual'&&!m.tool&&!m.two&&m.ks.length===1&&!m.own&&!legal(m,me)){const t=G.st[m.st].w[m.ks[0]];const mine=V.stands.filter(st=>st.mine).map(st=>st.slots).flat().find(x=>x.v===m.v&&!x.cut&&!x.flip);if(t&&mine)return {kind:'drag',from:mine.u,u:t.u}}
    if(m.a==='solo'&&!legal(m,me)&&!m.ep&&!m.flip){const mine=V.stands.filter(st=>st.mine).map(st=>st.slots).flat().find(x=>x.v===m.v&&!x.cut&&!x.flip);if(mine)return {kind:'tap',u:mine.u}}}
  return null}
function cvOf(V,u){for(const st of V.stands)for(const x of st.slots)if(x.u===u)return x.v;return null}
function placeGhost(V){const gh=document.getElementById('ghost');const tb=document.getElementById('tb');if(!tb)return;let plan=null;try{plan=V&&G&&UI.started?ghostPlan(V):null}catch(e){plan=null}
  const sig=plan?JSON.stringify(plan):'';if(!plan){if(gh)gh.remove();TBL.ghostSig='';return}
  const a=tileEl(plan.from!=null?plan.from:plan.u);if(!a){if(gh)gh.remove();return}
  const tbr=tb.getBoundingClientRect(),ar=a.getBoundingClientRect();let el=gh;if(!el){el=document.createElement('div');el.id='ghost';el.innerHTML='<svg viewBox="0 0 40 48" width="44" height="52"><path d="M14 22V8a3.5 3.5 0 0 1 7 0v12l9 3c3 1 5 3 5 7v6c0 6-4 10-10 10h-3c-5 0-8-2-10-6L6 31c-1-2 1-4 3-3l5 4z" fill="#fff" stroke="#1c1838" stroke-width="2.5" stroke-linejoin="round"/></svg>';tb.appendChild(el)}
  const x0=ar.left-tbr.left+ar.width*.5-14,y0=ar.top-tbr.top+ar.height*.55;el.style.left=x0+'px';el.style.top=y0+'px';el.dataset.kind=plan.kind;
  if(plan.kind==='drag'){const b=tileEl(plan.u);if(b){const br=b.getBoundingClientRect();el.style.setProperty('--dx',(br.left-tbr.left+br.width*.5-14-x0)+'px');el.style.setProperty('--dy',(br.top-tbr.top+br.height*.55-y0)+'px')}}
  TBL.ghostSig=sig}
function ghostDone(kind){if(!UI.ghost)return;if(kind==='info')UI.ghost.info=0;if(kind==='turn')UI.ghost.turn=0;lsSet('sf_ghost',{info:UI.ghost.info,turn:UI.ghost.turn});const gh=document.getElementById('ghost');if(gh)gh.remove()}
// ---------- input ----------
function tapTile(si,k){if(UI.first&&FG.ended()){refresh();return}const V=UI.V;if(!V||V.seat<0||G.over||UI.brief)return;const own=ownerOf(si)===V.seat;
  if(UI.ghost&&UI.ghost.info&&V.q&&V.q.kind==='infoStd'&&own)ghostDone('info');
  if(own)onMine(si,k);else onTile(si,k)}
function autoFire(){const sel=UI.sel,V=UI.V;if(!sel||sel.mode!=='dual'||!sel.tg.length||sel.v==null)return false;if(sel.two&&sel.v2==null)return false;const need=toolN(sel.tool);if(need!==99&&sel.tg.length<need)return false;
  const m=buildDual(sel);if(!m)return false;const err=legal(m,V.seat);if(err){toast(err);return false}if(UI.ghost&&UI.ghost.turn)ghostDone('turn');act(m,V.seat);return true}
function redTip(u){const e=tileEl(u);if(e){e.classList.remove('buzz');void e.offsetWidth;e.classList.add('buzz');setTimeout(()=>e.classList.remove('buzz'),700)}sfx('select');toast('Red: never name it. It reveals itself last.')}
function onMine(si,k){const V=UI.V;const sl=G.st[si].w[k];const me=V.seat;
  if(V.q&&V.q.who===me&&V.q.opts){const i=V.q.opts.findIndex(o=>o.d&&(o.d.u===sl.u||(o.d.st===si&&o.d.k===k)));if(i>=0){answer(i);return}if(sl.c==='r'||(V.stands[si].slots[k]||{}).c==='r'){redTip(sl.u);return}toast('Tap a glowing wire');return}
  const sel=UI.sel;if(sel&&(sel.mode==='choose'||sel.mode==='multi'))return onTile(si,k);
  const L=V.legal;const view0=V.stands[si].slots[k];
  // a red wire is never named: tapping it explains why (and reveals the reds when that is the legal move)
  if(view0&&!view0.cut&&view0.c==='r'&&!(L&&decider()===me&&L.other.some(m=>m.a==='reveal'))){redTip(sl.u);return}
  if(!L||decider()!==me){toast(G.actor>=0?nm(G.actor)+"'s turn":'Not now');return}
  const view=view0;if(view.cut)return;
  if(sel&&sel.mode==='flipown'){if(view.flip){UI.sel=Object.assign(sel.prev&&sel.prev.mode==='dual'?sel.prev:{mode:'dual',tg:[],v:null,v2:null,two:null},{fu:view.u,tool:null,v:null});sfx('select');refresh()}return}
  if(view.flip){// a face-down wire of mine: use it for a solo or point with it
    const soloF=L.solo.filter(m=>m.flip&&m.fu===view.u);if(soloF.length&&!L.flip.some(m=>m.fu===view.u)){act(soloF[0],me);return}
    if(L.flip.some(m=>m.fu===view.u)){UI.sel=Object.assign(sel&&sel.mode==='dual'?sel:{mode:'dual',tg:[],v:null,v2:null,two:null},{fu:view.u,tool:null});UI.sel.v=null;sfx('select');refresh();return}return}
  if(view.v==null)return;
  if(L.other.some(m=>m.a==='reveal')&&view.c==='r'){act({a:'reveal'},me);return}
  const v=view.v;
  if(sel&&sel.mode==='dual'&&sel.tg.length){const need=toolN(sel.tool);if(need!==99&&need>sel.tg.length){toast('Tap '+(need-sel.tg.length)+' more wire'+(need-sel.tg.length>1?'s':''));return}
    const vs=dualVals(sel);
    if(sel.two&&sel.v!=null&&sel.v2==null){if(v!==sel.v&&vs.includes(v)){sel.v2=v;sfx('select');if(!autoFire())refresh()}return}
    if(vs.includes(v)){sel.v=v;sel.own=sl.u;if(sel.v2===v)sel.v2=null;sfx('select');if(!autoFire())refresh();return}
    toast('You cannot say that here');return}
  if(sel&&sel.mode==='dual'&&sel.v===v&&!sel.tg.length){UI.sel=null;refresh();return}
  const solo=L.solo.filter(m=>m.v===v&&!m.flip);
  if(solo.length&&!(sel&&sel.mode==='dual'&&(sel.tool||sel.two))){const m=solo.find(x=>!x.ep)||solo[0];if(UI.ghost&&UI.ghost.turn)ghostDone('turn');act(m,me);return}
  const ok=L.plain.some(m=>m.v===v);if(!ok){toast(canName(me,v,{kind:'dual'})||'Nobody to point at');return}
  UI.sel=Object.assign(sel&&sel.mode==='dual'?sel:{mode:'dual',tool:null,tg:[],v:null,v2:null,two:null,fu:null},{v,own:sl.u});sfx('select');refresh()}
// the crew wires: onTile (ui.js) sets the target; a number picked first fires here
function afterTile(){const V=UI.V;if(UI.sel&&UI.sel.mode==='multi'&&UI.sel.tg.length===UI.sel.n){const m={a:'multi',kind:UI.sel.kind,tg:UI.sel.tg};const err=legal(m,V.seat);if(err){toast(err);UI.sel.tg.pop();refresh();return}act(m,V.seat);return}
  if(UI.sel&&UI.sel.mode==='dual')autoFire();else if(UI.sel&&UI.sel.mode==='choose'&&V&&!nextStep(UI.sel)){const rem=selRemaining(UI.sel);if(rem.length===1)act(rem[0],V.seat)}}
document.addEventListener('click',e=>{const t=e.target.closest('#tb .tile.glow,#tb .tile.sel,#tb .plate.glow,#tb .chip,#tb .eqk.glow');if(!t){{const rt=e.target.closest('#mine .tile.known.r:not(.cut)');if(rt&&G&&!G.over&&!UI.brief){if(UI.tut){const w=G.st[+rt.dataset.s].w[+rt.dataset.k];if(w)redTip(w.u)}else tapTile(+rt.dataset.s,+rt.dataset.k);return}}{const dt=e.target.closest('#tb .tile.crew');const V=UI.V;if(dt&&G&&!G.over&&V&&V.seat>=0&&!UI.brief&&!UI.tut&&!UI.coach){let msg='';   // a tap on a wire that cannot be picked is never silent
    if(V.q&&V.q.who===V.seat&&V.q.kind==='infoStd')msg='Not theirs: tap one of YOUR wires.';else if(decider()!==V.seat&&decider()>=0&&isHuman(decider()))msg='Wait: it is '+nm(decider())+"'s turn.";else if(dt.classList.contains('cut'))msg='That wire is already cut.';
    if(msg){dt.classList.remove('buzz');void dt.offsetWidth;dt.classList.add('buzz');setTimeout(()=>dt.classList.remove('buzz'),800);toast(msg);return}}}{const mt=e.target.closest('#mine .tile.known:not(.cut)'),V=UI.V;if(mt&&G&&!G.over&&V&&V.legal&&!V.q&&!UI.brief&&!UI.tut&&decider()===V.seat){const why=canName(V.seat,cv(G.st[+mt.dataset.s].w[+mt.dataset.k].id),{kind:'dual'});if(why){toast(why[0].toUpperCase()+why.slice(1));return}}}const tb=e.target.closest('#tb');if(tb&&UI.sel&&!e.target.closest('.tile,.chip,.plate,.eqk,button')&&G&&!G.over&&UI.sel.mode!=='choose'){UI.sel=null;refresh()}return}
  if(TBL.dragEnded&&Date.now()-TBL.dragEnded<300){return}
  if(t.classList.contains('tile')){const si=+t.dataset.s,k=+t.dataset.k;if(UI.sel&&UI.sel.mode==='dual'&&!UI.sel.v&&t.classList.contains('sel')&&t.classList.contains('crew')&&UI.sel.tg.length===1&&!UI.sel.tool){UI.sel=null;refresh();return}tapTile(si,k);afterTile();return}
  if(t.classList.contains('plate')){plateTap(+t.dataset.seat);return}
  if(t.classList.contains('eqk')){eqTap(t.dataset.eq);return}
  if(t.classList.contains('chip')){chipTap(+t.dataset.chip);return}});
function plateTap(seat){const V=UI.V;if(!V||V.seat<0)return;
  if(V.q&&V.q.who===V.seat&&V.q.kind==='designate'){const i=V.q.opts.findIndex(o=>o.d&&o.d.seat===seat);if(i>=0){answer(i);return}}
  const sel=UI.sel;if(sel&&sel.mode==='choose'){const step=nextStep(sel);if(step&&step.key){const vals=[...new Set(selRemaining(sel).map(m=>m[step.key]))];const hit=vals.find(v=>Array.isArray(v)?v.includes(seat):v===seat);if(hit!==undefined){sel.fixed[step.key]=hit;sfx('select');const rem=selRemaining(sel);if(rem.length===1&&!nextStep(sel)){act(rem[0],V.seat);return}refresh()}}}}
function eqTap(id){const V=UI.V;if(!V||V.seat<0)return;let moves=eqMovesFor(V,id);if(!moves.length)return;startChoose(moves,!(V.legal&&decider()===V.seat))}
function chipTap(n){const V=UI.V;const it=TBL.items&&TBL.items[n];if(!it||!V)return;const me=V.seat;
  switch(it.t){
  case 'q':answer(it.i);return;
  case 'cancel':UI.sel=null;sfx('click');refresh();return;
  case 'param':{const s=UI.sel;s.fixed[it.key]=it.v;sfx('select');const rem=selRemaining(s);if(rem.length===1&&!nextStep(s)){act(rem[0],me);return}refresh();return}
  case 'pick':{const m=selRemaining(UI.sel)[it.i];if(m)act(m,me);return}
  case 'multi':UI.sel={mode:'multi',kind:it.kind,n:it.n,tg:[]};sfx('select');refresh();return;
  case 'tool':{const s=UI.sel&&UI.sel.mode==='dual'?UI.sel:(UI.sel={mode:'dual',tool:null,tg:[],v:null,v2:null,two:null,fu:null});s.tool=s.tool===it.tool?null:it.tool;s.fu=null;if(s.v==='Y')s.v=null;
    if(s.tg.length){const st=s.tg[0].st;s.tg=s.tool==='eq5'?eq5Slots(st).map(k=>({st,k})):s.tg.slice(0,1)}sfx('select');refresh();return}
  case 'two':{const s=UI.sel&&UI.sel.mode==='dual'?UI.sel:(UI.sel={mode:'dual',tool:null,tg:[],v:null,v2:null,two:null,fu:null});s.two=s.two===it.tool?null:it.tool;s.v2=null;sfx('select');refresh();return}
  case 'grp':{const k=it.k;let moves=it.off||!V.legal?validMoves(me).filter(m=>moveKey(m)===k):V.legal.eq.concat(V.legal.other).filter(m=>moveKey(m)===k);if(!moves.length)return;
    if(moves.length===1&&!stepsOf(k).length){act(moves[0],me);return}startChoose(moves,!!it.off||!V.legal);return}
  case 'off':{const m=(V.off||[])[it.i];if(m)act(m,me);return}}}
// dragging my own number onto a crewmate's wire
(function(){let d=null;const tb=()=>document.getElementById('tb');
  document.addEventListener('pointerdown',e=>{const t=e.target.closest&&e.target.closest('#mine .tile.glow.g-val,#mine .tile.glow.g-solo');if(!t||e.button>0)return;d={t,x:e.clientX,y:e.clientY,on:false,id:e.pointerId,el:null}},true);
  document.addEventListener('pointermove',e=>{if(!d||e.pointerId!==d.id)return;const dx=e.clientX-d.x,dy=e.clientY-d.y;
    if(!d.on&&Math.hypot(dx,dy)>12){d.on=true;const r=d.t.getBoundingClientRect();const c=d.t.cloneNode(true);c.className+=' dragc';c.style.cssText=`position:fixed;left:${r.left}px;top:${r.top}px;width:${r.width}px;height:${r.height}px;z-index:50;pointer-events:none;margin:0`;document.body.appendChild(c);d.el=c;d.r=r;d.t.classList.add('lift');sfx('select')}
    if(d.on){d.el.style.transform=`translate(${dx}px,${dy}px) scale(1.12) rotate(${Math.max(-12,Math.min(12,dx/8))}deg)`;const o=document.elementFromPoint(e.clientX,e.clientY);const crew=o&&o.closest&&o.closest('#crew .tile');document.querySelectorAll('#crew .tile.hov').forEach(x=>x.classList.remove('hov'));if(crew)crew.classList.add('hov')}},true);
  const end=e=>{if(!d||e.pointerId!==d.id)return;const was=d;d=null;if(!was.on)return;TBL.dragEnded=Date.now();if(was.el)was.el.remove();was.t.classList.remove('lift');document.querySelectorAll('#crew .tile.hov').forEach(x=>x.classList.remove('hov'));
    if(e.type==='pointercancel')return;const o=document.elementFromPoint(e.clientX,e.clientY);const ct=o&&o.closest&&o.closest('#crew .tile');const V=UI.V;if(!ct||!V||V.seat<0||!V.legal)return;
    const si=+ct.dataset.s,k=+ct.dataset.k;const sl=V.stands[si]&&V.stands[si].slots[k];const mv=V.stands.filter(s=>s.mine).map(s=>s.slots).flat().find(x=>x.u===+was.t.dataset.u);if(!sl||!mv||mv.v==null)return;
    if(!V.legal.plain.some(m=>m.st===si&&m.ks[0]===k&&m.v===mv.v)){toast('Not that wire');return}
    if(ownerOf(si)===V.seat)return;UI.sel={mode:'dual',tool:null,tg:[{st:si,k}],v:mv.v,own:mv.u,v2:null,two:null,fu:null};if(UI.ghost&&UI.ghost.turn)ghostDone('turn');autoFire()};
  document.addEventListener('pointerup',end,true);document.addEventListener('pointercancel',end,true)})();
// ---------- keeping the layout right on every size change (iOS reports the old size right after a rotation) ----------
// the felt grows or shrinks when a sibling (scorecard, strip, banner) changes height after a pass: lay out again
if(window.ResizeObserver){let busy=0;const ro=new ResizeObserver(()=>{if(busy)return;busy=1;try{layoutTable()}catch(e){}busy=0});const hook=()=>{const f=document.getElementById('felt'),m=document.getElementById('mine');if(!f)return setTimeout(hook,100);ro.observe(f);if(m)ro.observe(m)};hook()}
if(window.GXV)GXV.watch(()=>{try{layoutTable()}catch(e){}});
else (function(){let t=null,t2=null;const go=()=>{try{layoutTable()}catch(e){}};const deb=()=>{clearTimeout(t);clearTimeout(t2);t=setTimeout(go,60);t2=setTimeout(go,420)};
  window.addEventListener('resize',deb);window.addEventListener('orientationchange',deb);if(window.visualViewport)window.visualViewport.addEventListener('resize',deb);
  const init=()=>{const b=document.getElementById('tb');if(b&&window.ResizeObserver)new ResizeObserver(deb).observe(b)};if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init()})();
// anything that grows after a layout (my stand gaining a row, a token, the score or preview strip) can leave crew wires under my stand:
// every refresh checks, synchronously (tiles never move after they are drawn), and lays the table out again when the crew no longer fits.
// The same overflow right after a relayout means it cannot fit better: no relayout loop.
TBL.fit=function(){const c=document.getElementById('crew');if(!c||!G||!UI.started)return;const over=()=>c.scrollHeight>c.clientHeight+1;if(!over()){TBL.fitSig=null;return}
  const sig=()=>c.scrollHeight+'/'+c.clientHeight+'/'+c.querySelectorAll('.tile').length+'/'+innerWidth+'x'+innerHeight;if(sig()===TBL.fitSig)return;layoutTable();TBL.fitSig=over()?sig():null};
(function(){const o=refresh;refresh=function(){const r=o.apply(this,arguments);try{TBL.fit()}catch(e){}return r}})();
// some crew changes land outside refresh (late token and flip renders): a light check twice a second catches an overflow that persists
setInterval(()=>{const c=document.getElementById('crew');if(!c||!G||!UI.started||c.scrollHeight<=c.clientHeight+1){TBL.over0=0;return}if(!TBL.over0){TBL.over0=1;return}TBL.over0=0;try{TBL.fit()}catch(e){}},500);
// review R1 (row 4): tap a name plate (or its ★ / tool icon) for what the icons mean; the goal card carries the same legend
const TOOL_DOES={dd:'point at two wires with one number',pt3:'point at three neighbouring wires',pt10:'name two numbers at one wire',sweep:'everybody says if they hold a number',handsets:'trade one wire with a crewmate'};
function plateTip(seat,el){const V=UI.V;if(!G||!V||!V.seats||!V.seats[seat])return;const q=V.seats[seat];const L=[];const me=V.seat===seat;
  L.push('<b>'+esc(me?'You':q.nm)+'</b>'+(q.human?'':' · computer crewmate')+' · '+uncutOf(seat).length+' wire'+(uncutOf(seat).length===1?'':'s')+' left');
  if(seat===G.captain)L.push('<span class="star">★</span> Foreman: takes the first turn.');
  if(q.ch&&CHARS[q.ch]&&ITEMS[CHARS[q.ch].item])L.push(`<u class="tl" style="--ai:var(--a-${CHARS[q.ch].item})"></u> ${esc(ITEMS[CHARS[q.ch].item].n)}: ${q.chUsed?'used up this job.':(TOOL_DOES[CHARS[q.ch].item]||'a tool')+'. Once per job.'}`);
  {const by=G.hist.filter(h=>h.seat===seat&&(h.kind==='solo'||h.ok)).length;if(by)L.push('Good cuts so far: '+by+'.')}
  if(standsOf(seat).length>1)L.push('Two stands: each one is sorted low to high on its own.');
  let t=document.getElementById('ptip');if(!t){t=document.createElement('div');t.id='ptip';t.setAttribute('role','status');t.addEventListener('click',()=>{t.hidden=true});document.body.appendChild(t)}
  t.innerHTML=L.map(x=>'<div>'+x+'</div>').join('');t.hidden=false;const r=el.getBoundingClientRect();const w=Math.min(300,innerWidth-24);t.style.width=w+'px';
  t.style.left=Math.max(12,Math.min(innerWidth-w-12,r.left+r.width/2-w/2))+'px';const below=r.bottom+6+t.offsetHeight<innerHeight-8;t.style.top=(below?r.bottom+6:Math.max(8,r.top-6-t.offsetHeight))+'px';
  clearTimeout(t._h);t._h=setTimeout(()=>{t.hidden=true},5000)}
document.addEventListener('pointerdown',e=>{const t=document.getElementById('ptip');if(t&&!t.hidden&&!t.contains(e.target))t.hidden=true},true);
document.addEventListener('click',e=>{const p=e.target.closest&&e.target.closest('#tb .plate');if(!p||p.classList.contains('glow'))return;plateTip(+p.dataset.seat,p)});
// review R1 (row 6): job 1 is short, so its result card shows which core moves you used, and what to try next job
function job1Check(){if(!G||G.mission!==1||UI.coach||UI.tut||UI.camp)return '';const me=UI.V&&UI.V.seat>=0?UI.V.seat:-1;if(me<0)return '';
  const H=G.hist.filter(h=>h.seat===me);const it=G.seats[me]&&G.seats[me].ch&&CHARS[G.seats[me].ch]?ITEMS[CHARS[G.seats[me].ch].item]:null;
  const L=[['Match',H.some(h=>h.kind==='dual'&&h.ok)],...(H.some(h=>h.kind==='dual'&&!h.ok)?[['Wrong guess',true]]:[]),['Solo cut',H.some(h=>h.kind==='solo')]];if(it)L.push([it.n,!!G.seats[me].chUsed]);
  const miss=L.filter(x=>!x[1]).map(x=>x[0]);
  return `<p class="jchk">${L.map(x=>`<span class="${x[1]?'on':''}">${x[1]?'✓':'○'} ${esc(x[0])}</span>`).join('')}</p>${miss.length?`<p class="jnext">Next job, try: ${esc(miss.join(', ')||'reading the tokens')}.</p>`:''}`}
// a drawer is taller than its text: a tap on its blank part closes it, like a tap outside a popup (never a silent tap over the board)
document.addEventListener('click',e=>{const b=e.target;if(b&&b.classList&&b.classList.contains('gx-drawer-body')&&typeof GX!=='undefined'&&GX.open){GX.close()}});
