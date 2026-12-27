// ===================== part 3: starting games, title, pass-the-device, result, windows, menu, music =====================
const RIVALS = ['Tamsin Reed', 'Dr Okoro Bell', 'Mira Holt'], LIKES = { 'Tamsin Reed': 'research', 'Dr Okoro Bell': 'explore', 'Mira Holt': 'cards', 'Captain Ines Quell': 'explore', 'Dr Aurel Vane': 'research' };
function startGame(mode, o) {
  o = o || {}; clearTimeout(wait.t); wait.fn = null; const np = o.np || 2, seats = [];
  for (let i = 0; i < np; i++) seats.push(mode === 'hot' ? { name: 'Player ' + (i + 1) } : i === 0 ? { name: 'You' } : { name: (o.names && o.names[i - 1]) || RIVALS[(i - 1) % 3], ai: o.lvl || 'normal' }); seats.forEach(s => { if (s.ai) s.style = LIKES[s.name] || 'mixed'; }); if (o.seats) seats.splice(0, 9, ...o.seats);
  G = VG.newGame({ np, seats, side: o.side, seed: o.seed, solo: !!o.solo, rivalLevel: o.rivalLevel == null ? o.lvl : o.rivalLevel, rivalName: o.rivalName, first: o.first, twist: o.twist || null, rounds: o.rounds, x4: o.x4, x5: o.x5, lead5: o.lead5, lead4: o.lead4, leaders: o.leaders, track: o.track, red: o.red, goals: o.goals, goalTop: o.goalTop, fierce: o.fierce, story: o.story, x7: o.x7, x8: o.x8, promo: o.promo });
  UI.mode = mode; UI.said = null; UI.humans = seats.map((s, i) => s.ai ? -1 : i).filter(i => i >= 0); UI.view = UI.humans[0] || 0; UI.camp = o.camp || null; UI.resDone = false;
  if (o.setup) o.setup(G); enterGame(); return G;
}
function enterGame() {
  ['#start', '#rs', '#pass', '#stagec', '#fx'].forEach(s => { $(s).hidden = true; }); Object.assign(UI, { endTip: '', started: true, busy: false, sel: null, undo: [], seen: [], chain: [], auto: null, batch: null, scale: 1, want: {}, intent: {}, rung: {}, got: null, slots: null, lastR: '', tip: '', showing: null, stall: false, skip: false, rivalOn: false, fresh: null });
  try { GX.close(); } catch (e) { } if (UI.mode === 'first') UI.tip = ''; else if (UI.camp && UI.camp.goal) UI.tip = 'Goal: ' + UI.camp.goal.text; else if (G.turns < G.np) UI.tip = G.p[UI.view].lead ? leadTip(G.p[UI.view].lead) : G.goals ? 'The crew wants ' + G.goals.length + ' things. Do them first: the grey note shows them.' : 'Most points after ' + G.rounds + ' rounds wins. The notes show what to go for.';
  if (!G.mark) markRound(); UI.acted = 0; UI.t0 = null; UI.told = null; CH.w = 0; render(); musicSync(); if (fgOn() && G.fg.op !== G.round) { save(); return stOpen(); } if (UI.humans.length > 1 && G.phase === 'play' && isHuman(VG.actor(G))) { save(); return showPass(VG.actor(G)); } goOn();
}
function showTitle() {
  clearTimeout(wait.t); wait.fn = null; UI.busy = false; UI.rivalOn = false; UI.camp = null; closeSlip(); fxHide(); $('#stagec').hidden = true; const o = UI.opts; o.side = UI.prefs.side || 1; const done = !!UI.prefs.firstDone, sf = hasSave(FIRSTKEY), sv = hasSave(), st = $('#start');
  const crew = (o.hot ? Math.max(2, o.opp + 1) + ' friends, one device' : o.opp === 0 ? 'alone against a rival crew, level ' + o.solo : o.opp + (o.opp === 1 ? ' rival, ' : ' rivals, ') + o.lvl) + (o.side === 2 ? ', far shore' : '') + boxWords();
  const play = `<button type="button" class="btn${done ? ' go' : ''}" data-a="start">Play<small>${esc(crew)}</small></button>`, first = `<button type="button" class="btn${done ? '' : ' go'}" data-a="first">${sf ? 'Go on with your first game' : 'First game'}<small>learn in 5 stages</small></button>`;
  const w = innerWidth, h = innerHeight, crowd = o.hot ? Math.max(2, o.opp + 1) : 1 + o.opp;
  st.innerHTML = `<div class="tland" aria-hidden="true">${titleScene(w, h, crowd)}</div>
    <div class="tcloth"><h1 class="logo">Vinegrave</h1><p>Five rounds on a wild island. Most points wins: the climb, idols, guardians and cards.</p></div>
    <div class="tpost"><div class="tbtns">${sv ? '<button type="button" class="btn" data-a="loadsave">Continue<small>your last game</small></button>' : ''}${done ? play + first : first + play}<button type="button" class="btn" data-a="story">Journey<small>${esc(campLine())}</small></button></div></div>
    <button type="button" class="ttag" data-a="tset" aria-expanded="${!!UI.tset}">Rivals and island</button><button type="button" class="ttag tbx" data-bx-open>Boxes and cards</button>
    ${UI.tset === 'box' ? boxPanel() : ''}<div class="tsets" ${UI.tset && UI.tset !== 'box' ? '' : 'hidden'}><b>Who comes along?</b><div class="seg">${[[1, '1 rival'], [2, '2'], [3, '3'], [0, 'Alone']].map(([v, l]) => `<button type="button" class="chipb${o.opp === v && !o.hot ? ' on' : ''}" data-a="opt" data-k="opp" data-v="${v}" aria-pressed="${o.opp === v && !o.hot}">${l}</button>`).join('')}<button type="button" class="chipb${o.hot ? ' on' : ''}" data-a="opt" data-k="hot" data-v="${o.hot ? 0 : 1}" aria-pressed="${!!o.hot}">Friends</button></div>
    ${o.opp === 0 && !o.hot ? `<b>How strong is the crew?</b>` : ''}<div class="seg">${o.opp === 0 && !o.hot ? (BOXES().fierce ? [5, 6, 7, 8, 9, 10] : [0, 1, 2, 3, 4, 5]).map(v => `<button type="button" class="chipb num${o.solo === v ? ' on' : ''}" data-a="opt" data-k="solo" data-v="${v}" aria-label="Level ${v}" aria-pressed="${o.solo === v}">${v}</button>`).join('') : ['easy', 'normal', 'hard'].map(v => `<button type="button" class="chipb${o.lvl === v ? ' on' : ''}" data-a="opt" data-k="lvl" data-v="${v}" aria-pressed="${o.lvl === v}">${cap1(v)}</button>`).join('')}</div>${o.opp === 0 && !o.hot ? alonePanel() + '<button type="button" class="btn" data-a="tale">The second story<small>six chapters, alone or as a pair</small></button>' + s1Btn() : o.hot ? '<button type="button" class="btn" data-a="tale" data-two="hot">The second story<small>six chapters, two players together</small></button>' : ''}<b>Which side of the island?</b><div class="seg">${[[1, 'Near shore', 'Start here'], [2, 'Far shore', 'Lost explorers']].map(([v, l, t]) => `<button type="button" class="chipb${(o.side || 1) === v ? ' on' : ''}" data-a="opt" data-k="side" data-v="${v}" aria-pressed="${(o.side || 1) === v}">${l}<small>${t}</small></button>`).join('')}</div><button type="button" class="btn" data-a="boxes">More for the table<small>${esc(boxWords().slice(2))}</small></button><button type="button" class="btn" data-a="tset">Done</button></div>`;
  st.hidden = false; musicSync();
}
UIACT.tset = () => { UI.tset = !UI.tset; showTitle(); };
UIACT.opt = t => { const k = t.dataset.k, v = t.dataset.v; UI.opts[k] = k === 'lvl' ? v : +v; if (k === 'hot') UI.opts.hot = !!+v; if (k === 'opp') UI.opts.hot = false; UI.prefs.side = UI.opts.side; savePrefs(); showTitle(); };
UIACT.quick = () => { if ((BOXES().lead || BOXES().lead5) && !UI.led) { const n = UI.opts.hot ? Math.max(2, UI.opts.opp + 1) : 1; return pickLeaders(Array.from({ length: n }, (x, i) => 'Player ' + (i + 1)), L => { UI.led = L; $('#start').hidden = true; UIACT.quick(); }); }
  const more = Object.assign(boxOpts(), UI.led ? { leaders: UI.led } : {}); UI.led = null; const o = UI.opts, side = o.side || 1; if (o.hot) return startGame('hot', Object.assign({ side, first: 'draw', np: Math.max(2, o.opp + 1) }, more)); if (o.opp === 0) return startGame('solo', Object.assign({ side, np: 1, solo: true, rivalLevel: o.solo, rivalName: 'Vane\'s crew' }, more)); startGame('vs', Object.assign({ side, first: 'draw', np: o.opp + 1, lvl: o.lvl }, more)); };
UIACT.start = UIACT.quick; UIACT.again = () => { closeRes(); UIACT.quick(); }; UIACT.story = () => storyOpen(); UIACT.first = () => { if (!hasSave(FIRSTKEY) || !loadSave(FIRSTKEY)) startFirst(); };
UIACT.loadsave = () => { if (!loadSave()) { try { localStorage.removeItem(SAVEKEY); } catch (e) { } showTitle(); } };
UIACT.title = () => { closeRes(); showTitle(); }; UIACT.showres = () => showResult(); UIACT.look = () => closeRes();
UIACT.campfin = () => { closeRes(); try { GXC.finish(G); campBest(); } catch (e) { console.error(e); showTitle(); } };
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
  if (!G || G.phase !== 'over') return; if (stS()) return taleResult(); const r = $('#rs'), def = UI.camp && typeof GXC !== 'undefined' && GXC.active() ? UI.camp : null, one = UI.humans.length === 1, me = UI.humans[0] || 0, iWon = one ? G.winner === me : G.winner >= 0, ok = def ? campIsWon(G, def) : iWon, m = def ? campMetrics(G) : null, T = table(), won = G.winner;
  const mine = VG.score(G, me).total, rest = T.P.filter(x => x.i !== me).map(x => x.n), best = rest.length ? Math.max.apply(null, rest) : 0, tie = T.P.filter(x => x.n === Math.max.apply(null, T.P.map(y => y.n))).length > 1;
  const head = def ? (ok ? 'Stop won' : 'Stop lost') : won === -1 ? 'A tie' : one ? (iWon ? 'You win' : short(won) + ' wins') : G.p[won].name + ' wins';
  const why = won === -1 ? 'Same points, same climb.' : tie ? 'Equal points. The first in the temple wins, then the higher climb.' : `${one ? `${mine} to ${best}` : ''}${T.why ? (one ? ', ' : '') + 'by ' + T.why.replace('climb', 'the climb').replace('temple', 'temple tiles') : ''}.`;
  let extra = ''; if (def) { const got = def.stars.map((st, i) => ok && (i === 0 || (GXC.testStar ? GXC.testStar(st.test, m) : false))); extra = `<ul class="rgoals">${def.stars.map((st, i) => `<li class="${got[i] ? 'on' : ''}">${ic('star')}${esc(st.text)}</li>`).join('')}</ul>`; }
  const btns = def ? '<button type="button" class="btn go tbtn" data-a="campfin">Go on</button>' : `<button type="button" class="btn go tbtn" data-a="again">${UI.mode === 'first' ? 'Play the full game' : 'Play again'}</button><button type="button" class="btn" data-a="look">See the island</button><button type="button" class="btn" data-a="title">Title</button>`;
  r.innerHTML = `<div class="tbox rbox"><h2>${esc(head)}</h2><p class="tag2">${esc(why)}</p>${UI.endTip && !def ? `<p>${esc((UI.mode === 'first' ? '' : 'After you passed: ') + UI.endTip)}</p>` : ''}${extra}<div class="rplayers">${scoreTable()}</div><div class="tbtns row">${btns}</div></div>`; r.hidden = false; musicSync(); sfx.play(ok ? 'win' : 'fear');
  if (def && m) campBest(def.id, m.score);
  if (!UI.resDone && UI.mode !== 'first' && !def && window.GNS && GNS.result) { UI.resDone = true; try { GNS.result({ game: 'vinegrave', mode: UI.mode === 'hot' ? 'hot' : UI.mode === 'solo' ? 'solo' : 'vs', level: UI.opts.lvl, seats: G.p.map((p, i) => ({ name: p.name, me: UI.humans.indexOf(i) >= 0, ai: p.ai || undefined })), winner: G.winner, scores: G.p.map((p, i) => VG.score(G, i).total), turns: G.turns }); } catch (e) { } }
}
// ---------------------------------------------------------------- windows: count, log, menu (rules: rules.js)
const mkEl = h => { const d = document.createElement('div'); d.innerHTML = h; return d; };
function scoresEl() { return mkEl(!G ? 'No game yet.' : scoreTable() + '<p>Every player starts with 10 points of empty shrines (1, 2, 3, 4) and 2 Dread cards.</p><p><button type="button" class="btn" data-gx="logd">What happened so far</button></p>'); }
function logEl() { return mkEl(G ? '<div class="loglist">' + G.log.slice(-80).reverse().map(l => `<div>${esc(l.t)}</div>`).join('') + '</div>' : ''); }
// card reference: every card, guardian, ruin, camp site and idol, searchable, tap for the large view (shared gx-kit drawer, no extra bar button)
function refInit() {
  if (!GX.reference) return;
  const cardItem = id => { const c = V.CARDS[id]; return { id: 'c-' + id, name: c.name, text: c.text + (c.t !== 'fear' ? ' Trip: ' + c.tr.map(x => V.TNAME[x]).join(' and ') + '.' : ' Travel: Boot.'), count: c.t === 'item' || c.t === 'art' ? 1 : (id === 'dread' ? 19 : 1), tags: [c.t === 'item' ? 'Item' : c.t === 'art' ? 'Artifact' : c.t === 'fear' ? 'Dread' : 'Starting card', V.TNAME[c.tr[0]]].concat(c.free ? ['Free'] : []), meta: (c.t === 'item' ? c.cost + (c.cost === 1 ? ' coin' : ' coins') : c.t === 'art' ? c.cost + (c.cost === 1 ? ' compass' : ' compasses') : 'start deck') + ' · ' + (c.vp || 0) + (Math.abs(c.vp || 0) === 1 ? ' point' : ' points'), pic: { card: id } }; };
  let helpItem, guardItem, siteItem, idolItem; const S = [
    { id: 'items', title: 'Items', items: V.ITEMS.map(cardItem) },
    { id: 'arts', title: 'Artifacts', items: V.ARTS.map(cardItem) },
    { id: 'basic', title: 'Starting cards', items: ['grant', 'grant2', 'trail', 'trail2', 'dread'].map(cardItem) },
    { id: 'help', title: 'Helpers', items: V.HELPERS.map(helpItem = h => ({ id: 'h-' + h, name: helpName(h), text: 'Silver: ' + V.opText(V.HELP[h].s) + '. Gold: ' + V.opText(V.HELP[h].g) + '.', tags: ['Helper'], meta: V.HELP[h].main ? 'main action' : 'free, once a round', pic: { help: V.HELP[h].job } })) },
    { id: 'guards', title: 'Guardians', items: V.GUARDS.map(guardItem = g => ({ id: 'g-' + g, name: V.GUARD[g].name, text: 'Price: ' + gWords(V.GUARD[g]) + '. ' + V.GUARD[g].text, tags: ['Guardian'], meta: '5 points', pic: { guard: g } })) },
    { id: 'ruins', title: 'Ruins', items: V.S1.concat(V.S2).map(siteItem = t => ({ id: 's-' + t, name: V.SITE[t].name, text: 'Dig: ' + V.siteText(V.SITE[t]) + '.', tags: ['Level ' + V.SITE[t].lvl], meta: 'Discover for ' + V.DISC[V.SITE[t].lvl] + ' compasses', pic: { site: t } })) },
    { id: 'camp', title: 'Camp sites', items: V.CAMP.map(c => ({ id: 's-' + c.id, name: c.name, text: 'Dig: gain ' + V.resText(c.rew) + '. Travel: ' + c.cost.map(t => V.TNAME[t]).join(' + ') + '.', tags: ['Camp'], meta: 'always open', pic: { site: c.id } })) },
    { id: 'idols', title: 'Idols', items: V.IDOLS.map(idolItem = i => ({ id: 'i-' + i, name: V.IDOL[i].name, text: 'Its gift when you find it: ' + V.opText(V.IDOL[i].gift) + '. Worth 3 points.', tags: ['Idol'], meta: '3 points', pic: { idol: i } })) }
  ];
  const X = V.X4, into = (id, L, f) => { S.find(s => s.id === id).items.push(...L.map(f).map(it => Object.assign(it, { tags: it.tags.concat('Leaders box') }))); };
  into('items', X.ITEMS, cardItem); into('arts', X.ARTS.concat('twin-idols2'), cardItem); into('help', X.HELPERS.concat('h-digger2'), helpItem); into('guards', X.GUARDS, guardItem); into('ruins', X.S1.concat(X.S2), siteItem); into('idols', X.IDOLS, idolItem);
  { const Y = V.X5, L = S.map(s => s.items.length); into('items', Y.ITEMS, cardItem); into('arts', Y.ARTS, cardItem); into('help', Y.HELPERS.concat('h-rusty'), helpItem); into('guards', Y.GUARDS, guardItem); into('ruins', Y.S1.concat(Y.S2), siteItem); into('idols', Y.IDOLS, idolItem); S.forEach((s, i) => s.items.slice(L[i]).forEach(it => { it.tags = it.tags.map(t => t === 'Leaders box' ? 'Second box' : t); }));
    { const Z = V.X7, L7 = S.map(s => s.items.length); into('help', Z.HELPERS, helpItem); into('guards', Z.GUARDS, guardItem); into('ruins', Z.S1.concat(Z.S2), siteItem); into('idols', Z.IDOLS, idolItem); S.forEach((s, i) => s.items.slice(L7[i]).forEach(it => { it.tags = it.tags.map(t => t === 'Leaders box' ? 'Night and day' : t); })); S.find(s => s.id === 'camp').items.push(...['night', 'day'].reduce((a, k) => a.concat(V.CLIMBS[k].CAMP.map(c => ({ id: 's-' + c.id, name: c.name, text: 'Dig: ' + V.siteText(V.SITE[c.id]) + '. Travel: Boot, second space ' + c.b.map(t => V.TNAME[t]).join(' + ') + '.', tags: ['Camp', V.CLIMBS[k].name], meta: V.CLIMBS[k].name, pic: { site: c.id } }))), [])); }
    { const Q = V.X8, L8 = S.map(s => s.items.length); into('items', Q.ITEMS, cardItem); into('arts', Q.ARTS, cardItem); into('ruins', Q.S1.concat(Q.S2), siteItem); S.forEach((s, i) => s.items.slice(L8[i]).forEach(it => { it.tags = it.tags.map(t => t === 'Leaders box' ? 'Later cards' : t); })); }
    S.push({ id: 'enc', title: 'Encounters', items: Object.keys(V.ENC).filter(k => V.ENC[k].deck < 6).map(k => { const E = V.ENC[k]; return { id: k, name: E.name, text: 'Now: ' + V.opText(E.l) + '. Or later' + (E.free ? ', free' : '') + ': ' + V.opText(E.r) + '.', tags: ['Encounter', 'Second box'], meta: 'deck ' + E.deck, pic: { enc: k } }; }) }); }
  S.push({ id: 'lead', title: 'Leaders and their cards', items: [].concat(...V.LEADS.concat(V.LEADS5).map(k => { const D = V.LEAD[k]; return [{ id: 'l-' + k, name: D.name, text: D.say + (D.blue.length ? ' Own gift: ' + D.blue.map(V.opText).join('; or: ') + '.' : ''), tags: ['Leader', D.x5 ? 'Second box' : 'Leaders box'], meta: D.ex + (D.ex > 1 ? ' explorers' : ' explorer'), pic: { help: k } }].concat(D.deck.filter(c => V.CARDS[c].lead).map(cardItem).map(it => Object.assign(it, { tags: it.tags.concat(D.name, D.x5 ? 'Second box' : 'Leaders box') }))); })) });
  GX.beforeShow(id => { if (id === 'refd') GX.refData(refSecs(S)); });
  GX.reference(S, { id: 'refd', title: 'All cards', label: 'Cards', button: false,
    picture: (it, big) => { const w = big ? 170 : 64, P = it.pic;
      if (P.card) return big ? `<div class="refc">${cardHTML(P.card, { big: 1 })}</div>` : `<div style="width:${w}px">${PIC.obj(P.card)}</div>`;
      return `<div style="width:${w}px">${P.enc ? PIC.enc(P.enc) : P.help ? PIC.help(P.help) : P.guard ? PIC.guard(P.guard) : P.site ? PIC.site(P.site) : PIC.idol(P.idol)}</div>`; },
    inGame: it => !!G && it.pic && it.pic.card && (G.row.indexOf(it.pic.card) >= 0 || G.p.some(p => p.hand.concat(p.deck, p.play).indexOf(it.pic.card) >= 0)) });
}
// only what lies on the table: a box that is off is not listed (tableHas: rules.js)
const REFBOX = { 'Leaders box': 'x4', 'Second box': 'x5', 'Night and day': 'x7', 'Later cards': 'x8' }, SWAPPED = { 'c-twin-idols': 0, 'c-twin-idols2': 1, 'h-h-digger': 0, 'h-h-digger2': 1 };
function refSecs(S) {
  const led = tableHas('swap'), climb = t => Object.keys(V.CLIMBS).find(k => V.CLIMBS[k].name === t), has = (s, it) => {
    if (it.id in SWAPPED) return led === !!SWAPPED[it.id]; if (it.id === 'h-h-rusty') return tableHas('lead5');
    if (s.id === 'lead') return tableHas(it.tags.indexOf('Second box') >= 0 ? 'lead5' : 'lead'); if (s.id === 'enc') return tableHas('x5');
    return it.tags.every(t => REFBOX[t] ? tableHas(REFBOX[t]) : !climb(t) || tableHas(climb(t))); };
  return S.map(s => Object.assign({}, s, { items: s.items.filter(it => has(s, it)) })).filter(s => s.items.length);
}
UIACT.cards = () => { try { GX.show('refd'); } catch (e) { } };
function drawers() {
  GX.drawer('scored', 'Points', scoresEl()); GX.drawer('logd', 'What happened', logEl());
  GX.onShow = id => { if (id === 'scored') GX.drawer('scored', 'Points', scoresEl()); if (id === 'logd') GX.drawer('logd', 'What happened', logEl()); if (id === 'setd') GX.drawer('setd', 'Menu', menuEl()); UI.sel = null; closeSlip(); };
}
function menuEl() {
  const d = document.createElement('div'); d.className = 'mlist'; const b = (l, fn) => { const e = document.createElement('button'); e.type = 'button'; e.className = 'btn'; e.textContent = l; e.addEventListener('click', () => { GX.close(); setTimeout(fn, 30); }); d.appendChild(e); };
  b('Continue', () => { }); b('Rules', () => GXR.open()); b('Practise one rule', () => { try { VGLessons.open(); } catch (e) { } }); b('Settings', () => GX.show('prefd')); b('New game', restartGame); b('Leave', showTitle); return d;
}
function menu() {
  GX.drawer('setd', 'Menu', menuEl());
  GX.settings({ id: 'prefd', title: 'Settings',
    sound: S => { S.appendChild(GX.row('Sound effects', GX.onoff(UI.prefs.sound !== false, v => { UI.prefs.sound = v; savePrefs(); }))); S.appendChild(GX.row('Music', GX.onoff(UI.prefs.music !== false, v => { UI.prefs.music = v; savePrefs(); musicSync(); }))); },
    game: S => { S.appendChild(GX.row("The rival's turn", GX.seg([['calm', 'Calm'], ['fast', 'Fast']], UI.prefs.pace || 'calm', v => { UI.prefs.pace = v; savePrefs(); }, "The rival's turn"), 'A tap always hurries it')); const c = document.createElement('button'); c.type = 'button'; c.className = 'btn'; c.textContent = 'All cards'; c.addEventListener('click', () => GX.show('refd')); S.appendChild(GX.row('Every card and place', c)); const bx = document.createElement('button'); bx.type = 'button'; bx.className = 'btn'; bx.textContent = 'Boxes and cards'; bx.setAttribute('data-bx-open', ''); S.appendChild(GX.row('Box by box', bx)); },
    about: { name: 'Vinegrave', version: '2.0', text: 'An original island expedition for the Game Night Shelf. All pictures on the table are drawn for this game.' } });
}
function restartGame() { if (UI.camp && typeof GXC !== 'undefined') { const id = UI.camp.id; closeRes(); try { GXC.play(id); } catch (e) { UIACT.quick(); } return; } closeRes(); if (stS()) return UIACT.taleagain(); if (UI.mode === 'first') return startFirst(); if (G && UI.mode === 'hot') return startGame('hot', { np: G.np }); UIACT.quick(); }
// ---------------------------------------------------------------- music (silent until files exist in media/music)
function musicSlot() { if (!G || !$('#start').hidden) return ['tavern', 0]; if (G.phase === 'over') return [G.winner === UI.humans[0] ? 'victory' : 'defeat', 1]; if (UI.camp && UI.camp.boss) return ['fight', 0]; return ['main', 0]; }
function musicInit() {
  try { const m = {}; (window.VG_MUSIC || []).forEach(n => m[n] = 'url:music/' + n + '.mp3'); if (window.GA) GA.init({ sfx: {}, music: m, key: 'vg' }); } catch (e) { }
  try { GXMUS.init({ key: 'vg', slots: [['tavern', 'Menu'], ['main', 'Expedition'], ['fight', 'Boss'], ['victory', 'Victory'], ['defeat', 'Defeat']], loops: ['tavern', 'main', 'fight'], slot: musicSlot, on: () => UI.prefs.music !== false }); } catch (e) { }
}
function musicSync() { try { GXMUS.sync(); } catch (e) { } }
