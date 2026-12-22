// ===================== part 3: starting games, title, pass-the-device, result, windows, menu, music =====================
const RIVALS = ['Tamsin Reed', 'Dr Okoro Bell', 'Mira Holt'], LIKES = { 'Tamsin Reed': 'research', 'Dr Okoro Bell': 'explore', 'Mira Holt': 'cards', 'Captain Ines Quell': 'explore', 'Dr Aurel Vane': 'research' };
function startGame(mode, o) {
  o = o || {}; clearTimeout(wait.t); wait.fn = null; const np = o.np || 2, seats = [];
  for (let i = 0; i < np; i++) seats.push(mode === 'hot' ? { name: 'Player ' + (i + 1) } : i === 0 ? { name: 'You' } : { name: (o.names && o.names[i - 1]) || RIVALS[(i - 1) % 3], ai: o.lvl || 'normal' }); seats.forEach(s => { if (s.ai) s.style = LIKES[s.name] || 'mixed'; });
  G = VG.newGame({ np, seats, side: o.side, seed: o.seed, solo: !!o.solo, rivalLevel: o.rivalLevel || o.lvl, rivalName: o.rivalName, twist: o.twist || null, rounds: o.rounds });
  UI.mode = mode; UI.humans = seats.map((s, i) => s.ai ? -1 : i).filter(i => i >= 0); UI.view = UI.humans[0] || 0; UI.camp = o.camp || null; UI.resDone = false;
  if (o.setup) o.setup(G); enterGame(); return G;
}
function enterGame() {
  ['#start', '#rs', '#pass', '#stagec', '#fx'].forEach(s => { $(s).hidden = true; }); Object.assign(UI, { endTip: '', started: true, busy: false, sel: null, undo: [], seen: [], chain: [], auto: null, batch: null, scale: 1, want: {}, intent: {}, rung: {}, got: null, slots: null, lastR: '', tip: '', showing: null, stall: false, skip: false, rivalOn: false, fresh: null });
  try { GX.close(); } catch (e) { } if (UI.mode === 'first') firstEnter(); else if (UI.camp && UI.camp.goal) UI.tip = 'Goal: ' + UI.camp.goal.text; else if (G.turns < G.np) UI.tip = 'Most points after ' + G.rounds + ' rounds wins. The notes show what to go for.';
  if (!G.mark) markRound(); UI.acted = 0; UI.t0 = null; UI.told = null; CH.w = 0; render(); musicSync(); goOn();
}
function showTitle() {
  clearTimeout(wait.t); wait.fn = null; UI.busy = false; UI.rivalOn = false; UI.camp = null; closeSlip(); fxHide(); $('#stagec').hidden = true; const o = UI.opts; o.side = UI.prefs.side || 1; const done = !!UI.prefs.firstDone, sf = hasSave(FIRSTKEY), sv = hasSave(), st = $('#start');
  const crew = (o.hot ? Math.max(2, o.opp + 1) + ' friends, one device' : o.opp === 0 ? 'alone against a rival crew' : o.opp + (o.opp === 1 ? ' rival, ' : ' rivals, ') + o.lvl) + (o.side === 2 ? ', far shore' : '');
  const play = `<button type="button" class="btn${done ? ' go' : ''}" data-a="start">Play<small>${esc(crew)}</small></button>`, first = `<button type="button" class="btn${done ? '' : ' go'}" data-a="first">${sf ? 'Go on with your first game' : 'First game'}<small>learn while you play, round by round</small></button>`;
  const w = innerWidth, h = innerHeight, crowd = o.hot ? Math.max(2, o.opp + 1) : 1 + o.opp;
  st.innerHTML = `<div class="tland" aria-hidden="true">${titleScene(w, h, crowd)}</div>
    <div class="tcloth"><h1 class="logo">Vinegrave</h1><p>Five rounds on a wild island. Most points wins: the climb, idols, guardians and cards.</p></div>
    <div class="tpost"><div class="tbtns">${sv ? '<button type="button" class="btn" data-a="loadsave">Continue<small>your last game</small></button>' : ''}${done ? play + first : first + play}<button type="button" class="btn" data-a="story">Story<small>${esc(campLine() || '10 stages')}</small></button></div></div>
    <button type="button" class="ttag" data-a="tset" aria-expanded="${!!UI.tset}">Rivals and island</button>
    <div class="tsets" ${UI.tset ? '' : 'hidden'}><b>Who comes along?</b><div class="seg">${[[1, '1 rival'], [2, '2'], [3, '3'], [0, 'Alone']].map(([v, l]) => `<button type="button" class="chipb${o.opp === v && !o.hot ? ' on' : ''}" data-a="opt" data-k="opp" data-v="${v}" aria-pressed="${o.opp === v && !o.hot}">${l}</button>`).join('')}<button type="button" class="chipb${o.hot ? ' on' : ''}" data-a="opt" data-k="hot" data-v="${o.hot ? 0 : 1}" aria-pressed="${!!o.hot}">Friends</button></div>
    <div class="seg">${['easy', 'normal', 'hard'].map(v => `<button type="button" class="chipb${o.lvl === v ? ' on' : ''}" data-a="opt" data-k="lvl" data-v="${v}" aria-pressed="${o.lvl === v}">${cap1(v)}</button>`).join('')}</div><b>Which side of the island?</b><div class="seg">${[[1, 'Near shore', 'Start here'], [2, 'Far shore', 'Lost explorers']].map(([v, l, t]) => `<button type="button" class="chipb${(o.side || 1) === v ? ' on' : ''}" data-a="opt" data-k="side" data-v="${v}" aria-pressed="${(o.side || 1) === v}">${l}<small>${t}</small></button>`).join('')}</div><button type="button" class="btn" data-a="tset">Done</button></div>`;
  st.hidden = false; musicSync();
}
UIACT.tset = () => { UI.tset = !UI.tset; showTitle(); };
UIACT.opt = t => { const k = t.dataset.k, v = t.dataset.v; UI.opts[k] = k === 'lvl' ? v : +v; if (k === 'hot') UI.opts.hot = !!+v; if (k === 'opp') UI.opts.hot = false; UI.prefs.side = UI.opts.side; savePrefs(); showTitle(); };
UIACT.quick = () => { const o = UI.opts, side = o.side || 1; if (o.hot) return startGame('hot', { side, np: Math.max(2, o.opp + 1) }); if (o.opp === 0) return startGame('solo', { side, np: 1, solo: true, rivalLevel: o.lvl, rivalName: 'Vane\'s crew' }); startGame('vs', { side, np: o.opp + 1, lvl: o.lvl }); };
UIACT.start = UIACT.quick; UIACT.again = () => { closeRes(); UIACT.quick(); }; UIACT.story = () => storyOpen(); UIACT.first = () => { if (!hasSave(FIRSTKEY) || !loadSave(FIRSTKEY)) startFirst(); };
UIACT.loadsave = () => { if (!loadSave()) { try { localStorage.removeItem(SAVEKEY); } catch (e) { } showTitle(); } };
UIACT.title = () => { closeRes(); showTitle(); }; UIACT.showres = () => showResult(); UIACT.look = () => closeRes();
UIACT.campfin = () => { closeRes(); try { GXC.finish(G); campBest(); } catch (e) { console.error(e); showTitle(); } };
UIACT.campretry = () => { closeRes(); try { GXC.finish(G); const b = document.querySelector('.gxc-res .gxc-btn.go'); if (b) b.click(); campBest(); } catch (e) { console.error(e); showTitle(); } };
/* best score per stage: the shared Story code keeps best:null, so the game records it and writes it back after every save */
function campBest(id, sc) {
  try { const K = 'vinegrave-camp-best', b = JSON.parse(localStorage.getItem(K) || '{}'); if (id && sc != null && (b[id] == null || sc > b[id])) b[id] = sc; localStorage.setItem(K, JSON.stringify(b));
    const pk = 'gns-campaign-vinegrave', P = JSON.parse(localStorage.getItem(pk) || 'null'); if (!P || !P.ch) return;
    Object.keys(b).forEach(k => { if (P.ch[k] && (P.ch[k].best == null || b[k] > P.ch[k].best)) P.ch[k].best = b[k]; }); localStorage.setItem(pk, JSON.stringify(P)); } catch (e) { }
}
UIACT.iam = () => { UI.view = VG.actor(G); $('#pass').hidden = true; UI.undo = []; readRivals(); render(); };
function showPass(s) { UI.sel = null; UI.undo = []; render(); $('#pass').innerHTML = `<div class="tbox"><h2>Pass the device</h2><p class="tag2">Hand it to ${esc(G.p[s].name)}. Cards stay hidden until then.</p><button type="button" class="btn go" data-a="iam">I am ${esc(G.p[s].name)}</button></div>`; $('#pass').hidden = false; }
function closeRes() { $('#rs').hidden = true; }
const CATS = [['research', 'glass', 'The climb'], ['temple', 'temple', 'Temple tiles'], ['idols', 'idol', 'Idols'], ['slots', 'star', 'Empty shrines'], ['guards', 'guard', 'Guardians'], ['cards', 'card', 'Cards'], ['fear', 'dread', 'Dread']];
const catPic = k => k === 'dread' ? `<i class="ic">${PIC.obj('dread')}</i>` : ic(k, k);
function scoreTable() {
  const P = table().P.map(x => Object.assign({}, x, { sc: Object.assign({}, x.i >= 0 ? VG.score(G, x.i) : x.sc, { total: x.i >= 0 ? VG.score(G, x.i).total : VG.rivalScore(G) }) }));
  return `<table class="sct"><tr><th></th>${P.map(x => `<th><span class="pwn">${PIC.pawn(x.i >= 0 ? HEX[x.i] : GREY)}</span>${esc(short(x.i))}</th>`).join('')}</tr>${CATS.map(c => `<tr><td>${catPic(c[1])}${c[2]}</td>${P.map(x => `<td>${x.sc[c[0]] || 0}</td>`).join('')}</tr>`).join('')}<tr class="tot"><td>Points</td>${P.map(x => `<td>${x.sc.total}</td>`).join('')}</tr></table>`;
}
function showResult() {
  if (!G || G.phase !== 'over') return; const r = $('#rs'), def = UI.camp && typeof GXC !== 'undefined' && GXC.active() ? UI.camp : null, one = UI.humans.length === 1, me = UI.humans[0] || 0, iWon = one ? G.winner === me : G.winner >= 0, ok = def ? campIsWon(G, def) : iWon, m = def ? campMetrics(G) : null, T = table(), won = G.winner;
  const mine = VG.score(G, me).total, rest = T.P.filter(x => x.i !== me).map(x => x.n), best = rest.length ? Math.max.apply(null, rest) : 0, tie = T.P.filter(x => x.n === Math.max.apply(null, T.P.map(y => y.n))).length > 1;
  const head = def ? (ok ? 'Stage won' : 'Stage lost') : won === -1 ? 'A tie' : one ? (iWon ? 'You win' : short(won) + ' wins') : G.p[won].name + ' wins';
  const why = won === -1 ? 'Same points, same climb.' : tie ? 'Equal points. The first in the temple wins, then the higher climb.' : `${one ? `${mine} to ${best}` : ''}${T.why ? (one ? ', ' : '') + 'by ' + T.why.replace('climb', 'the climb').replace('temple', 'temple tiles') : ''}.`;
  let extra = ''; if (def) { const got = def.stars.map((st, i) => ok && (i === 0 || (GXC.testStar ? GXC.testStar(st.test, m) : false))); extra = `<ul class="rgoals">${def.stars.map((st, i) => `<li class="${got[i] ? 'on' : ''}">${ic('star')}${esc(st.text)}</li>`).join('')}</ul>`; const op = def.opponent || {}, q = ok ? op.praise : op.taunt; if (q) extra += `<p class="tag2">${esc(op.name)}: “${esc(q)}”</p>`; }
  const btns = def ? (ok ? '<button type="button" class="btn go tbtn" data-a="campfin">Continue the story</button>' : '<button type="button" class="btn go tbtn" data-a="campretry">Try again</button><button type="button" class="btn" data-a="campfin">Story map</button>') : `<button type="button" class="btn go tbtn" data-a="again">${UI.mode === 'first' ? 'Play the full game' : 'Play again'}</button><button type="button" class="btn" data-a="look">See the island</button><button type="button" class="btn" data-a="title">Title</button>`;
  r.innerHTML = `<div class="tbox rbox"><h2>${esc(head)}</h2><p class="tag2">${esc(why)}</p>${UI.endTip && !def ? `<p>${esc('After you passed: ' + UI.endTip)}</p>` : ''}${extra}<div class="rplayers">${scoreTable()}</div><div class="tbtns row">${btns}</div></div>`; r.hidden = false; musicSync(); sfx.play(ok ? 'win' : 'fear');
  if (def && m) campBest(def.id, m.score);
  if (!UI.resDone && UI.mode !== 'first' && !def && window.GNS && GNS.result) { UI.resDone = true; try { GNS.result({ game: 'vinegrave', mode: UI.mode === 'hot' ? 'hot' : UI.mode === 'solo' ? 'solo' : 'vs', level: UI.opts.lvl, seats: G.p.map((p, i) => ({ name: p.name, me: UI.humans.indexOf(i) >= 0, ai: p.ai || undefined })), winner: G.winner, scores: G.p.map((p, i) => VG.score(G, i).total), turns: G.turns }); } catch (e) { } }
}
// ---------------------------------------------------------------- windows: count, log, rules, menu
const mkEl = h => { const d = document.createElement('div'); d.innerHTML = h; return d; };
function scoresEl() { return mkEl(!G ? 'No game yet.' : scoreTable() + '<p>Every player starts with 10 points of empty shrines (1, 2, 3, 4) and 2 Dread cards.</p><p><button type="button" class="btn" data-gx="logd">What happened so far</button></p>'); }
function logEl() { return mkEl(G ? '<div class="loglist">' + G.log.slice(-80).reverse().map(l => `<div>${esc(l.t)}</div>`).join('') + '</div>' : ''); }
const RULES_HTML = `<div class="rules">
<h3>How an expedition wins</h3><p>Most points after 5 rounds. Points come from the climb to the temple, temple tiles, idols, beaten guardians and your cards. Dread costs points.</p>
<h3>Your turn</h3><p>As many free actions as you like, and one main action. Then the next player goes. Pass when nothing good is left: the round ends when all have passed.</p>
<p><b>Main actions</b></p><ul><li><b>Dig.</b> Put an explorer on a free place, pay the trip, take its goods.</li>
<li><b>Discover.</b> 3 compasses for a ruin, 6 for a deep one, and the trip. You take the idol and its gift, then the goods. A guardian wakes.</li>
<li><b>Beat a guardian</b> where your explorer stands. Pay its price, sometimes also a trip sign or a card from your hand: 5 points and a gift you can use once.</li>
<li><b>Buy a card.</b> Items cost coins and go under your deck. Artifacts cost compasses and work at once.</li>
<li><b>Play a card</b> without the lightning sign. An artifact from your hand costs 1 tablet. Some cards say "pass": you get more, and your round ends.</li>
<li><b>Climb.</b> Move your magnifier or your notebook one step and pay the bridge. The notebook never passes the magnifier.</li></ul>
<p><b>Free actions</b></p><ul><li>Cards with the lightning sign, like Patron Letter and Trail Notes.</li><li>A helper, once a round. (The buyer is a main action.)</li><li>An idol into a shrine, for one of five gifts.</li><li>The gift of a guardian you beat.</li></ul>
<h3>A card does one thing</h3><p>Play it for its effect, or pay a trip with its sign. Not both.</p>
<h3>Words on the cards</h3><ul><li><b>Go:</b> dig or discover as part of the card. The signs beside it are paid already.</li><li><b>Use a camp or ruin:</b> you get what it gives without going there.</li><li><b>Tablet › arrowhead › jewel:</b> change one of yours one step up.</li><li><b>Once:</b> the card leaves the game when you play it.</li><li><b>Drop 1:</b> a card from your hand or from the ones you played leaves the game.</li></ul><h3>Trips</h3><p>A Boot can be paid by any sign, a Jeep or a Boat only by itself or a Plane. 2 coins hire a Plane. Some cards show two signs. Signs from helpers and gifts last until your turn ends.</p>
<h3>The climb</h3><p>Seven steps, then the temple. Pick your way: each bridge has its own price. The first marker on a stone takes the extra that lies there.</p><ul><li>Magnifier: a coin or a compass on each step, a card on step 6.</li><li>Notebook: a helper on steps 1 and 2, gold training on steps 3 and 4, then 3 compasses, a free artifact, a guardian beaten for nothing.</li><li>In the temple each climb action buys a tile: 2, 6 or 11 points.</li></ul>
<h3>End of a round</h3><p>Explorers come home. One that still stands beside a guardian brings a Dread card. Cards you laid down are shuffled and go under your deck. Helpers are ready again. You draw up to 5. At the stall the two cards beside the moon leave, and there is one more artifact.</p>
<h3>Points</h3><ul><li>Magnifier on steps 1 to 7: 1, 2, 4, 6, 9, 12, 16. In the temple 23, 21, 20 or 19 by order of arrival.</li><li>Notebook on steps 1 to 7: 0, 1, 2, 4, 6, 8, 10.</li><li>Temple tiles 2, 6, 11. Idols 3. Empty shrines 1, 2, 3, 4. Guardians 5. Cards as printed.</li><li>Dread card −1, fear tile −2.</li><li>Tie: first in the temple, then the higher climb.</li></ul>
<h3>The far shore</h3><p>The second side of the island: choose it on the title, under Rivals and island. Other trips to the ruins and another climb.</p><ul><li>Step 4 costs an idol that is not in a shrine. Your magnifier then rescues a lost explorer: a helper, tired until the next round.</li><li>Steps 6 and 7 give your magnifier a Dread card. On step 7 you pick one of the extras.</li><li>Magnifier: 1, 2, 3, 4, 5, 10, 15. Notebook: 0, 3, 4, 5, 8, 12, 15.</li><li>Temple tiles: a compass and 2 tablets, a jewel, or a coin and an arrowhead.</li></ul><h3>3 and 4 players</h3><p>Camps have a second space for two Boots: two camps with 3 players, all with 4.</p>
<h3>Alone</h3><p>You are second. A rival crew plays 10 tiles a round, one after each of your main actions: 5 block a place, 5 discover, climb, hunt and buy.</p>
<h3>What is our own</h3><ul><li>Names, words and pictures.</li><li>Cards, places, guardians, idols and helpers do what the published ones do, at the same price and for the same points.</li><li>No expansions.</li></ul></div>`;
function rulesEl() { return mkEl(RULES_HTML + '<p><button type="button" class="btn" data-a="cards">All cards</button></p>'); }
// card reference: every card, guardian, ruin, camp site and idol, searchable, tap for the large view (shared gx-kit drawer, no extra bar button)
function refInit() {
  if (!GX.reference) return;
  const cardItem = id => { const c = V.CARDS[id]; return { id: 'c-' + id, name: c.name, text: c.text + (c.t !== 'fear' ? ' Trip: ' + c.tr.map(x => V.TNAME[x]).join(' and ') + '.' : ' Travel: Boot.'), count: c.t === 'item' || c.t === 'art' ? 1 : (id === 'dread' ? 19 : 1), tags: [c.t === 'item' ? 'Item' : c.t === 'art' ? 'Artifact' : c.t === 'fear' ? 'Dread' : 'Starting card', V.TNAME[c.tr[0]]].concat(c.free ? ['Free'] : []), meta: (c.t === 'item' ? c.cost + (c.cost === 1 ? ' coin' : ' coins') : c.t === 'art' ? c.cost + (c.cost === 1 ? ' compass' : ' compasses') : 'start deck') + ' · ' + (c.vp || 0) + (Math.abs(c.vp || 0) === 1 ? ' point' : ' points'), pic: { card: id } }; };
  const S = [
    { id: 'items', title: 'Items', items: V.ITEMS.map(cardItem) },
    { id: 'arts', title: 'Artifacts', items: V.ARTS.map(cardItem) },
    { id: 'basic', title: 'Starting cards', items: ['grant', 'grant2', 'trail', 'trail2', 'dread'].map(cardItem) },
    { id: 'help', title: 'Helpers', items: V.HELPERS.map(h => ({ id: 'h-' + h, name: helpName(h), text: 'Silver: ' + V.opText(V.HELP[h].s) + '. Gold: ' + V.opText(V.HELP[h].g) + '.', tags: ['Helper'], meta: V.HELP[h].main ? 'main action' : 'free, once a round', pic: { help: V.HELP[h].job } })) },
    { id: 'guards', title: 'Guardians', items: V.GUARDS.map(g => ({ id: 'g-' + g, name: V.GUARD[g].name, text: 'Price: ' + gWords(V.GUARD[g]) + '. ' + V.GUARD[g].text, tags: ['Guardian'], meta: '5 points', pic: { guard: g } })) },
    { id: 'ruins', title: 'Ruins', items: V.S1.concat(V.S2).map(t => ({ id: 's-' + t, name: V.SITE[t].name, text: 'Dig: ' + V.siteText(V.SITE[t]) + '.', tags: ['Level ' + V.SITE[t].lvl], meta: 'Discover for ' + V.DISC[V.SITE[t].lvl] + ' compasses', pic: { site: t } })) },
    { id: 'camp', title: 'Camp sites', items: V.CAMP.map(c => ({ id: 's-' + c.id, name: c.name, text: 'Dig: gain ' + V.resText(c.rew) + '. Travel: ' + c.cost.map(t => V.TNAME[t]).join(' + ') + '.', tags: ['Camp'], meta: 'always open', pic: { site: c.id } })) },
    { id: 'idols', title: 'Idols', items: V.IDOLS.map(i => ({ id: 'i-' + i, name: V.IDOL[i].name, text: 'Its gift when you find it: ' + V.opText(V.IDOL[i].gift) + '. Worth 3 points.', tags: ['Idol'], meta: '3 points', pic: { idol: i } })) }
  ];
  GX.reference(S, { id: 'refd', title: 'All cards', label: 'Cards', button: false,
    picture: (it, big) => { const w = big ? 170 : 64, P = it.pic;
      if (P.card) return big ? `<div class="refc">${cardHTML(P.card, { big: 1 })}</div>` : `<div style="width:${w}px">${PIC.obj(P.card)}</div>`;
      return `<div style="width:${w}px">${P.help ? PIC.help(P.help) : P.guard ? PIC.guard(P.guard) : P.site ? PIC.site(P.site) : PIC.idol(P.idol)}</div>`; },
    inGame: it => !!G && it.pic && it.pic.card && (G.row.indexOf(it.pic.card) >= 0 || G.p.some(p => p.hand.concat(p.deck, p.play).indexOf(it.pic.card) >= 0)) });
}
UIACT.cards = () => { try { GX.show('refd'); } catch (e) { } };
function drawers() {
  GX.drawer('scored', 'Points', scoresEl()); GX.drawer('logd', 'What happened', logEl()); GX.drawer('rulesd', 'Rules', rulesEl());
  GX.onShow = id => { if (id === 'scored') GX.drawer('scored', 'Points', scoresEl()); if (id === 'logd') GX.drawer('logd', 'What happened', logEl()); if (id === 'setd') GX.drawer('setd', 'Menu', menuEl()); UI.sel = null; closeSlip(); };
}
function menuEl() {
  const d = document.createElement('div'); d.className = 'mlist'; const b = (l, fn) => { const e = document.createElement('button'); e.type = 'button'; e.className = 'btn'; e.textContent = l; e.addEventListener('click', () => { GX.close(); setTimeout(fn, 30); }); d.appendChild(e); };
  b('Continue', () => { }); b('Rules', () => GX.show('rulesd')); b('Practise one rule', () => { try { VGLessons.open(); } catch (e) { } }); b('Settings', () => GX.show('prefd')); b('New game', restartGame); b('Leave', showTitle); return d;
}
function menu() {
  GX.drawer('setd', 'Menu', menuEl());
  GX.settings({ id: 'prefd', title: 'Settings',
    sound: S => { S.appendChild(GX.row('Sound effects', GX.onoff(UI.prefs.sound !== false, v => { UI.prefs.sound = v; savePrefs(); }))); S.appendChild(GX.row('Music', GX.onoff(UI.prefs.music !== false, v => { UI.prefs.music = v; savePrefs(); musicSync(); }))); },
    game: S => { S.appendChild(GX.row("The rival's turn", GX.seg([['calm', 'Calm'], ['fast', 'Fast']], UI.prefs.pace || 'calm', v => { UI.prefs.pace = v; savePrefs(); }, "The rival's turn"), 'A tap always hurries it')); },
    about: { name: 'Vinegrave', version: '2.0', text: 'An original island expedition for the Game Night Shelf. All pictures on the table are drawn for this game.' } });
}
function restartGame() { if (UI.camp && typeof GXC !== 'undefined') { const id = UI.camp.id; closeRes(); try { GXC.play(id); } catch (e) { UIACT.quick(); } return; } closeRes(); if (UI.mode === 'first') return startFirst(); if (G && UI.mode === 'hot') return startGame('hot', { np: G.np }); UIACT.quick(); }
// ---------------------------------------------------------------- music (silent until files exist in media/music)
function musicSlot() { if (!G || !$('#start').hidden) return ['tavern', 0]; if (G.phase === 'over') return [G.winner === UI.humans[0] ? 'victory' : 'defeat', 1]; if (UI.camp && UI.camp.boss) return ['fight', 0]; return ['main', 0]; }
function musicInit() {
  try { const m = {}; (window.VG_MUSIC || []).forEach(n => m[n] = 'url:music/' + n + '.mp3'); if (window.GA) GA.init({ sfx: {}, music: m, key: 'vg' }); } catch (e) { }
  try { GXMUS.init({ key: 'vg', slots: [['tavern', 'Menu'], ['main', 'Expedition'], ['fight', 'Boss'], ['victory', 'Victory'], ['defeat', 'Defeat']], loops: ['tavern', 'main', 'fight'], slot: musicSlot, on: () => UI.prefs.music !== false }); } catch (e) { }
}
function musicSync() { try { GXMUS.sync(); } catch (e) { } }
