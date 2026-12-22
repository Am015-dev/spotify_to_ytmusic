// ===================== part 3: starting games, title, pass-the-device, result, windows, menu, music =====================
const RIVALS = ['Tamsin Reed', 'Dr Okoro Bell', 'Mira Holt'];
function startGame(mode, o) {
  o = o || {}; clearTimeout(wait.t); wait.fn = null; const np = o.np || 2, seats = [];
  for (let i = 0; i < np; i++) seats.push(mode === 'hot' ? { name: 'Player ' + (i + 1) } : i === 0 ? { name: 'You' } : { name: (o.names && o.names[i - 1]) || RIVALS[(i - 1) % 3], ai: o.lvl || 'normal' });
  G = VG.newGame({ np, seats, seed: o.seed, solo: !!o.solo, rivalLevel: o.rivalLevel || o.lvl, rivalName: o.rivalName, twist: o.twist || null, rounds: o.rounds });
  UI.mode = mode; UI.humans = seats.map((s, i) => s.ai ? -1 : i).filter(i => i >= 0); UI.view = UI.humans[0] || 0; UI.camp = o.camp || null; UI.resDone = false;
  if (o.setup) o.setup(G); enterGame(); return G;
}
function enterGame() {
  ['#start', '#rs', '#pass', '#stagec', '#fx'].forEach(s => { $(s).hidden = true; }); Object.assign(UI, { started: true, busy: false, sel: null, undo: null, seen: [], rung: {}, lastR: '', tip: '', showing: null, stall: false, skip: false, rivalOn: false, fresh: null });
  try { GX.close(); } catch (e) { } if (UI.mode === 'first') firstEnter(); else if (UI.camp && UI.camp.goal) UI.tip = 'Goal: ' + UI.camp.goal.text; else if (G.turns < G.np) UI.tip = 'Most points after ' + G.rounds + ' rounds wins.';
  CH.w = 0; render(); musicSync(); goOn();
}
function showTitle() {
  clearTimeout(wait.t); wait.fn = null; UI.busy = false; UI.rivalOn = false; UI.camp = null; closeSlip(); fxHide(); $('#stagec').hidden = true; const o = UI.opts, done = !!UI.prefs.firstDone, sf = hasSave(FIRSTKEY), sv = hasSave(), st = $('#start');
  const crew = o.hot ? Math.max(2, o.opp + 1) + ' friends, one device' : o.opp === 0 ? 'alone against a rival crew' : o.opp + (o.opp === 1 ? ' rival, ' : ' rivals, ') + o.lvl;
  const play = `<button type="button" class="btn${done ? ' go' : ''}" data-a="start">Play<small>${esc(crew)}</small></button>`, first = `<button type="button" class="btn${done ? '' : ' go'}" data-a="first">${sf ? 'Go on with your first game' : 'First game'}<small>learn while you play, round by round</small></button>`;
  st.innerHTML = `<div class="tbox"><div class="tpic" aria-hidden="true">${PIC.site('c-cove')}${PIC.temple()}${PIC.site('c-wreck')}</div><h1 class="logo">Vinegrave</h1><p class="tag2">Lead two explorers across the island. Most points after five rounds wins.</p>
    <div class="tbtns">${sv ? '<button type="button" class="btn" data-a="loadsave">Continue<small>your last game</small></button>' : ''}${done ? play + first : first + play}<button type="button" class="btn" data-a="story">Story<small>${esc(campLine() || '10 stages')}</small></button></div>
    <button type="button" class="link" data-a="tset" aria-expanded="${!!UI.tset}">Change rivals</button>
    <div class="tsets" ${UI.tset ? '' : 'hidden'}><div class="seg">${[[1, '1 rival'], [2, '2'], [3, '3'], [0, 'Alone']].map(([v, l]) => `<button type="button" class="chipb${o.opp === v && !o.hot ? ' on' : ''}" data-a="opt" data-k="opp" data-v="${v}" aria-pressed="${o.opp === v && !o.hot}">${l}</button>`).join('')}<button type="button" class="chipb${o.hot ? ' on' : ''}" data-a="opt" data-k="hot" data-v="${o.hot ? 0 : 1}" aria-pressed="${!!o.hot}">Friends</button></div>
    <div class="seg">${['easy', 'normal', 'hard'].map(v => `<button type="button" class="chipb${o.lvl === v ? ' on' : ''}" data-a="opt" data-k="lvl" data-v="${v}" aria-pressed="${o.lvl === v}">${cap1(v)}</button>`).join('')}</div></div></div>`;
  st.hidden = false; musicSync();
}
UIACT.tset = () => { UI.tset = !UI.tset; showTitle(); };
UIACT.opt = t => { const k = t.dataset.k, v = t.dataset.v; UI.opts[k] = k === 'lvl' ? v : +v; if (k === 'hot') UI.opts.hot = !!+v; if (k === 'opp') UI.opts.hot = false; showTitle(); };
UIACT.quick = () => { const o = UI.opts; if (o.hot) return startGame('hot', { np: Math.max(2, o.opp + 1) }); if (o.opp === 0) return startGame('solo', { np: 1, solo: true, rivalLevel: o.lvl, rivalName: 'Vane\'s crew' }); startGame('vs', { np: o.opp + 1, lvl: o.lvl }); };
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
UIACT.iam = () => { UI.view = VG.actor(G); $('#pass').hidden = true; UI.undo = null; render(); };
function showPass(s) { UI.sel = null; UI.undo = null; render(); $('#pass').innerHTML = `<div class="tbox"><h2>Pass the device</h2><p class="tag2">Hand it to ${esc(G.p[s].name)}. Cards stay hidden until then.</p><button type="button" class="btn go" data-a="iam">I am ${esc(G.p[s].name)}</button></div>`; $('#pass').hidden = false; }
function closeRes() { $('#rs').hidden = true; }
const CATS = [['research', 'glass', 'The climb'], ['temple', 'temple', 'Temple tiles'], ['idols', 'idol', 'Idols'], ['slots', 'star', 'Empty shrines'], ['guards', 'guard', 'Guardians'], ['cards', 'card', 'Cards'], ['fear', 'dread', 'Dread']];
const catPic = k => k === 'dread' ? `<i class="ic">${PIC.obj('dread')}</i>` : ic(k, k);
function scoreTable() {
  const P = table().P.map(x => Object.assign({}, x, { sc: Object.assign({}, x.sc, { total: x.i >= 0 ? VG.score(G, x.i).total : VG.rivalScore(G) }) }));
  return `<table class="sct"><tr><th></th>${P.map(x => `<th><span class="pwn">${PIC.pawn(x.i >= 0 ? HEX[x.i] : GREY)}</span>${esc(short(x.i))}</th>`).join('')}</tr>${CATS.map(c => `<tr><td>${catPic(c[1])}${c[2]}</td>${P.map(x => `<td>${x.sc[c[0]] || 0}</td>`).join('')}</tr>`).join('')}<tr class="tot"><td>Points</td>${P.map(x => `<td>${x.sc.total}</td>`).join('')}</tr></table>`;
}
function showResult() {
  if (!G || G.phase !== 'over') return; const r = $('#rs'), def = UI.camp && typeof GXC !== 'undefined' && GXC.active() ? UI.camp : null, one = UI.humans.length === 1, me = UI.humans[0] || 0, iWon = one ? G.winner === me : G.winner >= 0, ok = def ? campIsWon(G, def) : iWon, m = def ? campMetrics(G) : null, T = table(), won = G.winner;
  const mine = VG.score(G, me).total, rest = T.P.filter(x => x.i !== me).map(x => x.n), best = rest.length ? Math.max.apply(null, rest) : 0, tie = T.P.filter(x => x.n === Math.max.apply(null, T.P.map(y => y.n))).length > 1;
  const head = def ? (ok ? 'Stage won' : 'Stage lost') : won === -1 ? 'A tie' : one ? (iWon ? 'You win' : short(won) + ' wins') : G.p[won].name + ' wins';
  const why = won === -1 ? 'Same points, same climb.' : tie ? 'Equal points. The first in the temple wins, then the higher climb.' : `${one ? `${mine} to ${best}` : ''}${T.why ? (one ? ', ' : '') + 'by ' + T.why.replace('climb', 'the climb').replace('temple', 'temple tiles') : ''}.`;
  let extra = ''; if (def) { const got = def.stars.map((st, i) => ok && (i === 0 || (GXC.testStar ? GXC.testStar(st.test, m) : false))); extra = `<ul class="rgoals">${def.stars.map((st, i) => `<li class="${got[i] ? 'on' : ''}">${ic('star')}${esc(st.text)}</li>`).join('')}</ul>`; const op = def.opponent || {}, q = ok ? op.praise : op.taunt; if (q) extra += `<p class="tag2">${esc(op.name)}: “${esc(q)}”</p>`; }
  const btns = def ? (ok ? '<button type="button" class="btn go tbtn" data-a="campfin">Continue the story</button>' : '<button type="button" class="btn go tbtn" data-a="campretry">Try again</button><button type="button" class="btn" data-a="campfin">Story map</button>') : `<button type="button" class="btn go tbtn" data-a="again">${UI.mode === 'first' ? 'Play the full game' : 'Play again'}</button><button type="button" class="btn" data-a="look">See the island</button><button type="button" class="btn" data-a="title">Title</button>`;
  r.innerHTML = `<div class="tbox rbox"><h2>${esc(head)}</h2><p class="tag2">${esc(why)}</p>${extra}<div class="rplayers">${scoreTable()}</div><div class="tbtns row">${btns}</div></div>`; r.hidden = false; musicSync(); sfx.play(ok ? 'win' : 'fear');
  if (def && m) campBest(def.id, m.score);
  if (!UI.resDone && UI.mode !== 'first' && !def && window.GNS && GNS.result) { UI.resDone = true; try { GNS.result({ game: 'vinegrave', mode: UI.mode === 'hot' ? 'hot' : UI.mode === 'solo' ? 'solo' : 'vs', level: UI.opts.lvl, seats: G.p.map((p, i) => ({ name: p.name, me: UI.humans.indexOf(i) >= 0, ai: p.ai || undefined })), winner: G.winner, scores: G.p.map((p, i) => VG.score(G, i).total), turns: G.turns }); } catch (e) { } }
}
// ---------------------------------------------------------------- windows: count, log, rules, menu
const mkEl = h => { const d = document.createElement('div'); d.innerHTML = h; return d; };
function scoresEl() { return mkEl(!G ? 'No game yet.' : (gate() === 1 ? '<p>This round you only gather goods. Points start in round 2.</p>' : '') + scoreTable() + '<p>Every player starts with 5 points of empty shrines and 2 Dread cards.</p><p><button type="button" class="btn" data-gx="logd">What happened so far</button></p>'); }
function logEl() { return mkEl(G ? '<div class="loglist">' + G.log.slice(-80).reverse().map(l => `<div>${esc(l.t)}</div>`).join('') + '</div>' : ''); }
const RULES_HTML = `<div class="rules">
<h3>Goal</h3><p>Most points after 5 rounds.</p>
<h3>Your turn</h3><p>Do one of these, then the next player goes. When you have nothing left, pass. The round ends when all have passed.</p>
<ul><li><b>Dig.</b> Put an explorer on a free place. Pay its travel signs with cards from your hand. Take its goods.</li>
<li><b>Discover.</b> Pay 3 compasses for a ruin, 6 for a deep one, and the trip. You get an idol, its gift and the loot. A guardian wakes.</li>
<li><b>Beat a guardian</b> where your explorer stands. Pay its price: 5 points and a gift you can use once.</li>
<li><b>Play a card</b> for its goods. An artifact from your hand costs 1 tablet.</li>
<li><b>Buy a card.</b> Items cost coins and go under your deck. Artifacts cost compasses and work at once.</li>
<li><b>Climb.</b> Move your magnifier or your notebook one step. The notebook never passes the magnifier. In the temple you buy tiles.</li></ul>
<h3>Travel</h3><p>Each card pays one sign. A Boot can be paid by any card. A Plane pays any sign. 2 coins hire a Plane.</p>
<h3>Free, on your turn</h3><p>Use a guardian's gift. Set an idol in a shrine for one gift.</p>
<h3>End of a round</h3><p>Explorers come home. One that still stands beside a guardian brings a Dread card. You keep unplayed cards and draw up to 5. At the stall one item and one artifact leave, and there is one more artifact for sale.</p>
<h3>Points</h3><ul><li>Idol 3, guardian 5, empty shrine 1, 1, 1, 2.</li><li>Notebook on steps 1 to 7: 1, 2, 4, 6, 9, 12, 15.</li><li>Magnifier on steps 2 to 7: 1, 2, 3, 4, 6, 8. In the temple 10, 8, 6 or 4 by order of arrival.</li><li>Temple tiles 6 or 11. Cards as printed. Each Dread card costs 1.</li><li>Tie: first in the temple, then the higher climb.</li></ul>
<h3>Alone</h3><p>A rival crew does one thing after each of yours.</p>
<h3>What is different from the big box</h3><ul><li>Names, pictures and the numbers on cards, places, guardians, idols and steps are our own.</li><li>5 hidden ruins and 4 deep ones, not 8 and 4. Every ruin holds one idol, deep ones too.</li><li>Empty shrines are worth 1, 1, 1, 2, not 1, 2, 3, 4. The shrine gifts are our own.</li><li>The climb is one path. It does not branch, and the extra for the first is fixed.</li><li>Temple tiles are worth 6 or 11. There are no 2 point tiles.</li><li>No helpers, one board side, no expansions.</li><li>One explorer per camp, with any number of players.</li><li>You always keep unplayed cards. The game picks the cheapest cards for a trip.</li><li>Guardian gifts are goods or actions, never travel.</li></ul></div>`;
function rulesEl() { return mkEl(RULES_HTML + '<p><button type="button" class="btn" data-a="cards">All cards</button></p>'); }
// card reference: every card, guardian, ruin, camp site and idol, searchable, tap for the large view (shared gx-kit drawer, no extra bar button)
function refInit() {
  if (!GX.reference) return;
  const cardItem = id => { const c = V.CARDS[id]; return { id: 'c-' + id, name: c.name, text: c.text + (c.t !== 'fear' ? ' Travel: ' + V.TNAME[c.tr] + '.' : ' Travel: Boot.'), count: c.t === 'item' || c.t === 'art' ? 1 : (id === 'dread' ? 19 : 2), tags: [c.t === 'item' ? 'Item' : c.t === 'art' ? 'Artifact' : c.t === 'fear' ? 'Dread' : 'Starting card', V.TNAME[c.tr]], meta: (c.t === 'item' ? c.cost + (c.cost === 1 ? ' coin' : ' coins') : c.t === 'art' ? c.cost + (c.cost === 1 ? ' compass' : ' compasses') : 'start deck') + ' · ' + (c.vp || 0) + (Math.abs(c.vp || 0) === 1 ? ' point' : ' points'), pic: { card: id } }; };
  const S = [
    { id: 'items', title: 'Items', items: V.ITEMS.map(cardItem) },
    { id: 'arts', title: 'Artifacts', items: V.ARTS.map(cardItem) },
    { id: 'basic', title: 'Starting cards', items: ['grant', 'trail', 'dread'].map(cardItem) },
    { id: 'guards', title: 'Guardians', items: V.GUARDS.map(g => ({ id: 'g-' + g, name: V.GUARD[g].name, text: 'Overcome: pay ' + V.resText(V.GUARD[g].cost) + '. ' + V.GUARD[g].text, tags: ['Guardian'], meta: '5 points', pic: { guard: g } })) },
    { id: 'ruins', title: 'Ruins', items: V.S1.concat(V.S2).map(t => ({ id: 's-' + t, name: V.SITE[t].name, text: 'Dig: gain ' + V.resText(V.SITE[t].rew) + '.', tags: ['Level ' + V.SITE[t].lvl], meta: 'Discover for ' + V.DISC[V.SITE[t].lvl] + ' compasses', pic: { site: t } })) },
    { id: 'camp', title: 'Camp sites', items: V.CAMP.map(c => ({ id: 's-' + c.id, name: c.name, text: 'Dig: gain ' + V.resText(c.rew) + '. Travel: ' + c.cost.map(t => V.TNAME[t]).join(' + ') + '.', tags: ['Camp'], meta: 'always open', pic: { site: c.id } })) },
    { id: 'idols', title: 'Idols', items: V.IDOLS.map(i => ({ id: 'i-' + i, name: V.IDOL[i].name, text: 'Found when you discover a ruin: gain ' + V.resText(V.IDOL[i].gift) + '. Worth 3 points.', tags: ['Idol'], meta: '3 points', pic: { idol: i } })) }
  ];
  GX.reference(S, { id: 'refd', title: 'All cards', label: 'Cards', button: false,
    picture: (it, big) => { const w = big ? 170 : 64, P = it.pic;
      if (P.card) return big ? `<div class="refc">${cardHTML(P.card, { big: 1 })}</div>` : `<div style="width:${w}px">${PIC.obj(P.card)}</div>`;
      return `<div style="width:${w}px">${P.guard ? PIC.guard(P.guard) : P.site ? PIC.site(P.site) : PIC.idol(P.idol)}</div>`; },
    inGame: it => !!G && it.pic && it.pic.card && (G.row.indexOf(it.pic.card) >= 0 || G.p.some(p => p.hand.concat(p.deck, p.disc, p.play).indexOf(it.pic.card) >= 0)) });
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
