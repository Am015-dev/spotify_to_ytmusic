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

// ---- how to play: one page per subject; an expansion has its page only when it is in play (before a game: when it is switched on) ----
const ruleOn=k=>k==='xp'?(G&&!UI.info?G.xp:UI.xp)!=='base':G&&!UI.info?(k==='evo'?!!G.evoOn:exOn(k)):k==='evo'?UI.evo:!!UI.ex[k]&&(k!=='duo'||UI.n===2);
const pnFaceRow=(f,h,t)=>`<li><span class="die" aria-hidden="true">${faceSVG(f)}</span><div><b>${h}</b><p>${t}</p></div></li>`;
const pnExtra={
  cult:'<p>Resolve four of a kind to gain a cultist. You can gain one for each face.</p><p>Spend one on your turn for a heart, an energy or an extra reroll.</p>',
  tower:'<p>Be in the city already, then resolve four 1s to climb one level of the Spire.</p><p>Levels 1 and 2 give hearts and energy each turn. Reaching the top wins at once.</p>',
  bers:'<p>Resolve four claws to go on a rampage. You then roll the rampage die as well.</p><p>Healing with hearts calms you down.</p>',
  wick:'<p>Each three 1s gives 2 menace. Each three 2s gives 1. The gauge stops at 10.</p><p>At 3, 6 and 10 menace you take a menace tile.</p>',
  cost:'<p>Everyone starts in a costume with a power.</p><p>Smash a monster with three or more claws to buy its costume off its back.</p>',
  curse:'<p>A curse changes the rules for everyone.</p><p>The Omen Die can swap the curse, punish you or bless you. The Brass Beetle protects its holder from some curses.</p>',
  duo:'<p>With only two monsters the city pays energy, not stars.</p><p>Moving in gives 1 energy instead of 1 star. Starting your turn there gives 1 energy instead of 2 stars.</p>',
  evo:'<p>Each monster has 8 evolutions of its own. You start with one of two, and only you can see it.</p><p>Whenever you resolve three or more hearts, even in the city, look at two more and keep one.</p><h4>Two kinds</h4><p><b>Permanent</b> ones stay in play. <b>Temporary</b> ones are used once.</p><p>Some are played from your hand at a special moment. You are asked when you can.</p>'};
const RULE_PAGES=()=>{const goal=G&&!UI.info?GOAL():20;return [
 {id:'win',h:'How you win',x:`<p class="lead">Be the first to <b>${goal} stars</b> and survive your turn, or be the last monster standing.</p>
  <p>If everyone falls at once, nobody wins.</p><h4>What the dice give you</h4><ul class="faces">
  ${pnFaceRow('1','Three 1s: 1 star','Each extra 1 adds 1 star.')}${pnFaceRow('2','Three 2s: 2 stars','Each extra 2 adds 1 star.')}${pnFaceRow('3','Three 3s: 3 stars','Each extra 3 adds 1 star.')}
  ${pnFaceRow('E','Energy: 1 each','You buy power cards with it.')}${pnFaceRow('C','Claw: 1 damage each','From the city you hit everyone outside. From outside you hit the city.')}${pnFaceRow('H','Heart: heals 1 each','Up to 10 hearts, and not while you are in the city.')}</ul>`},
 {id:'turn',h:'Your turn',x:`<ol class="steps">
  <li><b>Roll.</b> Throw all six dice. Tap the ones you want to keep and roll the rest again, up to twice. You may reroll dice you kept earlier.</li>
  <li><b>Smash.</b> Tap SMASH! to use the dice: stars, energy, hearts and claws.</li>
  <li><b>The city.</b> If Downtown is empty, you must move in. That gives 1 star.</li>
  <li><b>Buy.</b> Spend energy on power cards, or save it for later.</li>
  <li><b>End.</b> Tap End turn. Effects for the end of your turn happen, then the next monster goes.</li></ol>`},
 {id:'city',h:'The city',x:`<p>The crown marks the monster in Downtown.</p><h4>Why go in</h4><p>Moving in gives 1 star. Starting your turn there gives 2 stars. Your claws hit every monster outside.</p>
  <h4>Why get out</h4><p>Hearts do not heal you there, and everyone outside is hitting you.</p>
  <h4>Yield</h4><p>When claw dice hit you in the city, you may yield. You still take the damage, and the monster that hit you moves in.</p>
  <h4>The Harbor</h4><p>With 5 or 6 monsters the Harbor is a second place in the city. You move there when Downtown is taken and the Harbor is empty. It closes when only four monsters are left.</p>`},
 {id:'cards',h:'Power cards',x:`<p>Three cards are for sale. Pay their price in energy after you use your dice.</p>
  <h4>Three kinds</h4><p><b>One-shot</b> cards happen at once.</p><p><b>Permanent</b> cards stay with you.</p><p><b>Save for later</b> cards wait for their moment.</p>
  <h4>New cards</h4><p>For 2 energy, throw away the three cards for sale and deal three fresh ones.</p>`},
 {id:'xp',h:'Brainjack',on:'xp',x:`<p>Every monster starts with 1 Brainjack token.</p><h4>Steal a roll</h4><p>When another monster finishes rolling, you may spend a token and use its dice as if they were yours. You then move and buy as usual. The other monster rolls again from the start.</p>
  <h4>Cards with a keyword</h4><p>You keep these cards until their moment, use them once, then discard them. You are asked when you can use one.</p><dl>${Object.entries(KWHELP).map(([k,v])=>`<dt>${KWN[k]}</dt><dd>${esc(v)}</dd>`).join('')}</dl>
  <h4>Two ways to play</h4><p>The Taster mixes the 24 new cards into the classic deck. The Full Set uses only the new cards.</p>`},
 ...EXPS.map(e=>({id:e.k,h:e.n,on:e.k,x:pnExtra[e.k]||`<p>${esc(e.d)}</p>`})),
 {id:'cases',h:'Special cases',x:`<h4>Who starts</h4><p>The first player is picked at random, not by a dice roll-off.</p><h4>When the win counts</h4><p>The stars are checked when the active monster ends its turn. It must survive the turn.</p>
  <h4>Order of the dice</h4><p>Stars and energy come first. When a monster you hit can strike back, you are asked whether hearts or claws come next. Settings can ask you every time.</p>
  <h4>Unclear cards</h4><p>Where the text of an expansion card was unclear, one reading is used for everybody.</p>`},
 {id:'online',h:'Online and keys',x:`<h4>Play online</h4><p>Under Options on the start screen, press Host a game and share the invite code. Friends open the same page, type the code and press Join a game.</p>
  <p>The page of the host runs the game. If the host leaves, the player in the lowest seat takes over. At worst the current roll is played again.</p><p>The computer fills empty seats and plays for anyone who drops out until they come back.</p>
  <h4>Keys</h4><dl class="keys"><dt>R</dt><dd>Reroll</dd><dt>Space</dt><dd>Use the dice, or end the turn</dd><dt>1 to 8</dt><dd>Keep a die</dd><dt>H</dt><dd>Suggest dice</dd><dt>P</dt><dd>Pause the computer</dd></dl>`},
 {id:'about',h:'About this version',x:`<p>All 66 classic cards, the 24 Brainjack cards, 72 evolutions, 12 costumes, 24 curses and 10 menace tiles follow the published cards.</p>
  <p>Names, pictures, card wording and the Journey are ours. A Journey stop may add its own rule. The card of the stop says so.</p><p>Extra monsters sold on their own and promo cards are left out.</p>`}
 ].filter(p=>!p.on||ruleOn(p.on))};
let RULE_AT='win';
function rulesHTML(){const P=RULE_PAGES(),i=Math.max(0,P.findIndex(p=>p.id===RULE_AT)),p=P[i],nx=P[i+1],pv=P[i-1];
  const list=`<nav class="pn-index" aria-label="Contents">${P.map(q=>`<button type="button" data-rule="${q.id}" ${q===p&&RULE_AT!=='index'?'aria-current="page"':''}>${esc(q.h)}</button>`).join('')}</nav>`;
  if(RULE_AT==='index')return `<div class="pn-rules idx">${list}</div>`;
  return `<div class="pn-rules">${list}<article><h3>${esc(p.h)}</h3>${p.x}</article>
   <footer>${pv?`<button type="button" class="pb" data-rule="${pv.id}">Back</button>`:'<span></span>'}<button type="button" class="pb idxb" data-rule="index">Contents</button>${nx?`<button type="button" class="pb go" data-rule="${nx.id}">Next: ${esc(nx.h)}</button>`:'<button type="button" class="pb go" data-gx="close">Back to the game</button>'}</footer></div>`}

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
document.addEventListener('click',e=>{const t=e.target.closest&&e.target.closest('[data-set],[data-rule],[data-restart]');if(!t)return;
  if(t.dataset.set){const i=t.dataset.set.indexOf(':');setOption(t.dataset.set.slice(0,i),t.dataset.set.slice(i+1));return}
  if(t.dataset.rule){RULE_AT=t.dataset.rule;const b=document.getElementById('rulesbody');b.innerHTML=rulesHTML();b.closest('.gx-drawer-body').scrollTop=0;const h=b.querySelector('[aria-current]');if(h&&h.offsetParent)h.focus({preventScroll:true});return}
  // New game: the second tap does it, one slip must not end a good game
  if(!t.dataset.sure&&G&&!G.winner&&!UI.info){t.dataset.sure='1';t.querySelector('b').textContent='Tap again to start over';t.querySelector('small').textContent='This game will be gone';return}
  resetMenu();GX.close();
  if(UI.camp)campStart(UI.camp);else if(NET.on||!G||G.first)toTitle();else freshGame(G.mode)});
function resetMenu(){const t=document.querySelector('[data-restart]');if(t){delete t.dataset.sure;t.querySelector('b').textContent='New game';t.querySelector('small').textContent='Same rules, same rivals'}}
// ---- a card with its picture, used for what I own and what the rivals own ----
const PN_KIND={K:'Permanent',D:'One-shot',C:'Save for later',U:'Costume'};
const pnCard=(id,name,kind,text)=>`<div class="pn-card">${cardPic(id,'pn-pic')||'<span class="pn-pic"></span>'}<div><b>${esc(name)}</b>${kind?`<i>${esc(kind)}</i>`:''}<p>${esc(text)}</p></div></div>`;
