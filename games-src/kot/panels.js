// ===== The reading pages: log, how to play, settings (owner 22 Dec: "unreadable"). Look: panels.css. One text face, one plain ground, one left edge. =====
// ---- icons: the same drawings as on the dice ----
const PN_IC={star:'<svg viewBox="0 0 60 60"><path d="M30 3 L37 20 L56 21 L42 33 L47 52 L30 42 L13 52 L18 33 L4 21 L23 20 Z" fill="#ffd23f" stroke="#1a1320" stroke-width="4" stroke-linejoin="round"/></svg>',
  crown:'<svg viewBox="0 0 60 60"><path d="M8 46V18l13 12 9-18 9 18 13-12v28z" fill="#ffd23f" stroke="#1a1320" stroke-width="4" stroke-linejoin="round"/></svg>',
  card:'<svg viewBox="0 0 60 60"><rect x="13" y="4" width="34" height="52" rx="6" fill="#fffdf6" stroke="#1a1320" stroke-width="4"/><path d="M32 14L21 33h8l-3 14 13-20h-8z" fill="#2ec27e" stroke="#1a1320" stroke-width="2.5" stroke-linejoin="round"/></svg>',
  out:'<svg viewBox="0 0 60 60"><path d="M6 30h38M30 14l16 16-16 16" fill="none" stroke="#1a1320" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  ko:'<svg viewBox="0 0 60 60"><path d="M12 12l36 36M48 12L12 48" fill="none" stroke="#b3202c" stroke-width="9" stroke-linecap="round"/></svg>',
  dot:'<svg viewBox="0 0 60 60"><circle cx="30" cy="30" r="8" fill="#1a1320"/></svg>'};
const pnIcon=k=>PN_IC[k]||faceSVG(k);
// ---- the log: one line per event; the dice line is split into what it gave ----
const N_WORD=['no','one','two','three','four','five','six','seven','eight'];
function logRows(l,actor){const q=l.s>=0?G.pl[l.s]:null,nm=q?mname(q):'';let t=String(l.t).trim(),m;const cap=s=>s.charAt(0).toUpperCase()+s.slice(1);
  const row=(ic,num,s)=>({ic,num,t:cap(s)});
  if(/ rolls 6 dice\.$/.test(t))return [];
  if(q&&(m=t.match(/ resolves( the stolen dice)?: (.+)\.$/)))return m[2].split(/, (?![^“]*”)/).reduce((o,x)=>{let k;
    if(k=x.match(/^(\d+)★ from (\d+)×(\d)$/))o.push(row('star','+'+k[1],`${N_WORD[k[2]]||k[2]} ${k[3]}s`));
    else if(k=x.match(/^(\d+)★ (.+)$/))o.push(row('star','+'+k[1],k[2]));
    else if(k=x.match(/^(\d+)⚡$/)){if(+k[1])o.push(row('E','+'+k[1],'energy'))}
    else if(k=x.match(/^healed (\d+)♥$/)){if(+k[1])o.push(row('H','+'+k[1],'healed'))}
    else if(/^smashes |^\S+( \S+)? −\d+$/.test(x)){}   // the hit has its own line in the log
    else if(x==='claws hit nobody')o.push(row('C','0','claws hit nobody'));
    else o.push(row('dot','',x));return o},[]);
  if(q&&(m=t.match(/ smashes (.+)\.$/))){const by={};m[1].split(', ').forEach(x=>{const k=x.match(/^(.+) \(−(\d+)( fire)?\)$/);if(k)(by[k[2]+(k[3]||'')]=by[k[2]+(k[3]||'')]||[]).push(k[1])});
    return Object.entries(by).map(([d,w])=>row('C',parseInt(d)?'−'+parseInt(d):'0',`${/fire/.test(d)?'fire burns':'hits'} ${w.length>1?w.slice(0,-1).join(', ')+' and '+w[w.length-1]:w[0]}`))}
  // everything else: the sentence without its actor when the actor heads the group, its gain in the number column
  if(q&&t.startsWith(nm+' '))t=l.s===actor?t.slice(nm.length+1):t;else if(q&&t.startsWith(nm+"'s ")&&l.s===actor)t=t.slice(nm.length+3);
  t=t.replace(/\.$/,'').replace(/\b[A-Z]{4,}\b/g,x=>x[0]+x.slice(1).toLowerCase());let num='',ic='dot';
  if(m=t.match(/ \(?(?:and gains |\+)(\d+) (star|energy|heart)s?\)?$/)){num='+'+m[1];ic={star:'star',energy:'E',heart:'H'}[m[2]];t=t.slice(0,m.index)}
  if(/ into (Downtown|the Harbor)$|^starts in (Downtown|the Harbor)$/.test(t)){ic='crown';t=t.replace(/^(storms|dashes|wades|marches) into/,'moves into').replace(/^starts in/,'starts the turn in');if(num)num+=' ★'}
  else if(/yields and flees the city$/.test(t)){ic='out';t=t.replace('yields and flees','yields and leaves')}
  else if(/ is knocked out!$|^is knocked out!$/.test(t)){ic='ko';t=t.replace('!','')}
  else if(/^Brainjacks /.test(t))t=t.replace('resolves its dice','uses its dice');
  else if(/buys? /.test(t))ic='card';
  else if(t===String(G.winText||'').replace(/\.$/,''))ic='crown';
  return [row(ic,num,t)]}
// turns, newest first: [{r, a, rows}]; a = the monster whose turn it was (-1 = the start of the game, or an old save)
function logTurns(){const out=[];for(let i=G.log.length-1;i>=0;i--){const l=G.log[i],pre=l.s<0&&!out.some(g=>g.a>=0),a=l.a===undefined||pre?-1:l.a,r=pre?0:l.r||0;let g=out[out.length-1];
    if(!g||g.r!==r||g.a!==a)out.push(g={r,a,rows:[]});const R=logRows(l,a);
    if(/ rolls \d+ dice\.$/.test(l.t))g.at=g.rows.length;
    if(g.at!==undefined&&/ resolves( the stolen dice)?: /.test(l.t)){g.rows.splice(g.at,0,...R);g.at=undefined}else g.rows.push(...R)}   // the dice line is logged last: what the dice gave comes before what followed from it
  return out.filter(g=>g.rows.length).reverse()}
function pnFace(k){const p=G.pl[k],me=k===meSeat();return `<span class="pn-face" style="--mc:${MONS[p.m].c}">${monFace(p.m)}</span><b class="pn-mon" style="--mc:${MONS[p.m].c}">${esc(mname(p))}${me?' <i>you</i>':''}</b>`}
function logHTML(){if(!G)return '<p class="pn-none">Nothing has happened yet.</p>';let r=null;
  return logTurns().slice(0,40).map(g=>{const h=g.r!==r?`<h3>${g.r?'Round '+g.r:'Start of the game'}</h3>`:'';r=g.r;
    return h+`<section class="pn-turn">${g.a>=0?`<div class="pn-head">${pnFace(g.a)}</div>`:''}<ul>${g.rows.map(x=>`<li><span class="ic" aria-hidden="true">${pnIcon(x.ic)}</span><span class="num">${x.num}</span><span class="tx">${esc(x.t)}</span></li>`).join('')}</ul></section>`}).join('')}

// ---- settings: every row is label left, choice right, and every choice is the same control ----
const pnSeg=(label,help,key,now,opts)=>`<div class="pn-row" role="group" aria-label="${esc(label)}"><div><b>${label}</b>${help?`<p>${help}</p>`:''}</div><span class="pn-seg">${opts.map(([v,l])=>`<button type="button" data-set="${key}:${v}" aria-pressed="${String(v)===String(now)}">${l}</button>`).join('')}</span></div>`;
const pnOnOff=(label,help,key,on)=>pnSeg(label,help,key,on?1:0,[[1,'On'],[0,'Off']]);
function settingsHTML(){const dev=/[?&]dev=1/.test(location.search);
  return `<section><h3>Play</h3>
   ${pnSeg('Speed of the rivals',UI.speed===2?'They play on by themselves.':'They wait for your tap after a turn.','speed',UI.speed,[[0,'Slow'],[1,'Normal'],[2,'Fast']])}
   ${pnOnOff('Pause the rivals','','pause',UI.paused)}
   ${pnSeg('Hearts or claws first','You choose the order of your dice.','order',UI.order==='ask'?'ask':'auto',[['auto','When it matters'],['ask','Every time']])}
   ${pnOnOff('Hints','Marks good dice and cards. The bulb on the table is the same switch.','hints',PPH.on)}</section>
  <section><h3>Sound</h3>${pnOnOff('Sound','Dice, smashes and cheers.','snd',SND.on)}${pnOnOff('Music','','mus',SND.music)}${pnSeg('Songs','','songs','',[['1','Choose']])}</section>
  <section><h3>Picture</h3>${pnSeg('Graphics','High looks best. Low runs fastest.','gfx',gfxPref(),[['auto','Auto'],['high','High'],['medium','Medium'],['low','Low']])}</section>
  ${dev?'<section><h3>For testing</h3><div class="pn-row"><div><b>Speed display</b></div><span class="pn-seg"><button type="button" data-perfhud="show">Show speed</button><button type="button" data-perfhud="test">Test speed</button></span></div></section>':''}`}
function renderSettings(){const e=document.getElementById('settings');if(!e)return;const f=document.activeElement&&document.activeElement.dataset&&document.activeElement.dataset.set;e.innerHTML=settingsHTML();if(f){const b=e.querySelector(`[data-set="${f}"]`);if(b)b.focus({preventScroll:true})}}
function setOption(k,v){
  if(k==='speed')setSpeed(+v);
  else if(k==='pause'){UI.paused=v==='1';render();schedule()}
  else if(k==='order')UI.order=v;
  else if(k==='hints'){if(PPH.on!==(v==='1'))document.getElementById('bulbbtn').click()}
  else if(k==='snd'){if(SND.on!==(v==='1'))toggleSound()}
  else if(k==='mus'){if(SND.music!==(v==='1'))toggleMusic()}
  else if(k==='songs'){GXMUS.open();return}
  else if(k==='gfx')setGfx(v);
  renderSettings()}
document.addEventListener('click',e=>{const t=e.target.closest&&e.target.closest('[data-set],[data-restart]');if(!t)return;
  if(t.dataset.set){const i=t.dataset.set.indexOf(':');setOption(t.dataset.set.slice(0,i),t.dataset.set.slice(i+1));return}
  // New game: the second tap does it, one slip must not end a good game
  if(!t.dataset.sure&&G&&!G.winner&&!UI.info){t.dataset.sure='1';t.querySelector('b').textContent='Tap again to start over';t.querySelector('small').textContent='This game will be gone';return}
  resetMenu();GX.close();
  if(UI.camp)campStart(UI.camp);else if(NET.on||!G||G.first)toTitle();else freshGame(G.mode)});
function resetMenu(){const t=document.querySelector('[data-restart]');if(t){delete t.dataset.sure;t.querySelector('b').textContent='New game';t.querySelector('small').textContent='Same rules, same rivals'}}
// ---- a card with its picture, used for what I own and what the rivals own ----
const PN_KIND={K:'Permanent',D:'One-shot',C:'Save for later',U:'Costume'};
const pnCard=(id,name,kind,text,extra)=>`<div class="pn-card">${cardPic(id,'pn-pic')||(typeof id!=='number'&&(base(id).startsWith('gf_')||base(id) in WTILES2)?`<span class="pn-pic">${cardIcon(id)}</span>`:'<span class="pn-pic"></span>')}<div><b>${esc(name)}</b>${kind?`<i>${esc(kind)}</i>`:''}<p>${esc(text)}</p>${extra||''}</div></div>`;
