// The course of a game: my turn, the rivals' turns one move after the other, harvest, buying, the end, title and menu. Rules live in engine.js.
var LS = { get: function (k) { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } }, set: function (k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { } }, del: function (k) { try { localStorage.removeItem(k); } catch (e) { } } };
var RUN = 0, REST = { calm: 1500, fast: 650, wait: 1500 }, hurry = null, TEST = /[?&](fast|scn)=/.test(location.search);
function snap() { var G = OH.G, l = G.log, e = G.ev; G.log = l.slice(-60); G.ev = []; var s = JSON.stringify(G); G.log = l; G.ev = e; return s; }
function save() { if (OH.G && !OH.G.over && UI.on && !TEST) LS.set('oh3_save', { G: JSON.parse(snap()), lv: UI.lv, fg: UI.fg, seen: UI.seen, jr: UI.jr, jl: UI.jl, je: UI.je }); }
function opts() { LS.set('oh3_opts', { speed: UI.speed, sound: UI.sound }); }
// wait ms; a tap on the table hurries it. false = the game was left meanwhile
function rest(ms, run) { return new Promise(function (ok) { var t, done = function () { clearTimeout(t); if (window.GXR && GXR.isOpen()) { t = setTimeout(done, 300); return; }   // the rivals wait while the rules book is open
    if (hurry === done) hurry = null; ok(run === undefined || run === RUN); }; if (TEST) ms = Math.min(ms, 20); hurry = done; t = setTimeout(done, ms); }); }
// ---------- words ----------
function resName(r, n) { return r === 'mc' ? (Math.abs(n) === 1 ? 'credit' : 'credits') : r === 'plant' ? (Math.abs(n) === 1 ? 'plant' : 'plants') : A.RES[r].name; }
function who(p) { return p ? esc(OH.G.pl[p].name) : 'You'; }
function moveSay(m, p) {   // what somebody does, as said at the table
  var c = m.id && OH.card(m.id), G = OH.G;
  switch (m.t) {
    case 'play': return 'plays <b>' + esc(c.name) + '</b>'; case 'act': return 'uses <b>' + esc(c.name) + '</b>';
    case 'std': return 'pays ' + OH.stdCost(p, m.k) + ' for ' + { power: 'a power plant', asteroid: 'a comet', aquifer: 'an ocean', greenery: 'a greenery', city: 'a city', rating: '1 rating', air: 'a step on Zohra', settle: 'an outpost' }[m.k];
    case 'tuck': return 'puts a card under the machines'; case 'tuckmore': return 'doubles the cubes on a card'; case 'sue': return 'goes to court'; case 'backevents': return m.id ? 'takes back <b>' + esc(OH.card(m.id).name) + '</b>' : 'takes no more back'; case 'merge': return 'joins with <b>' + esc(OH.card(m.id).name) + '</b>'; case 'twostd': return 'buys a project'; case 'gardencity': return 'builds a city on a garden'; case 'cathedral': return 'builds a bell tower'; case 'camp': return 'puts up a camp'; case 'campstep': return 'moves the camp';
    case 'board': return m.play ? 'plays the head start' : 'drops the head start'; case 'sellhand': return 'drops ' + m.ids.length + ' cards';
    case 'lobby': case 'party': return 'sends a delegate to <b>' + OH.MAP.PARTY[m.k].name + '</b>'; case 'policy': return 'uses the policy of ' + OH.MAP.PARTY[G.co.rule].name; case 'deleg': return 'moves a delegate'; case 'dry': return 'dries an ocean';
    case 'trade': case 'freetrade': return 'trades with <b>' + OH.MAP.OUT[m.k].name + '</b>'; case 'settle': return 'settles'; case 'newtile': return 'adds an outpost tile'; case 'marker': return 'moves a marker';
    case 'gov': return 'acts for the government'; case 'spend': return 'spends'; case 'again': return 'uses <b>' + esc(c.name) + '</b> again';
    case 'opener': return 'opens with <b>' + esc(c.name) + '</b>'; case 'prize': return 'funds a prize for free'; case 'playno': return 'plays no card';
    case 'green': return 'turns ' + OH.greenCost(p) + ' plants into a greenery'; case 'heat': return 'turns 8 heat into 1 temperature step';
    case 'mile': return 'claims the goal <b>' + OH.MAP.MILESTONES.filter(function (x) { return x.k === m.k; })[0].name + '</b>'; case 'award': return 'funds the prize <b>' + OH.MAP.AWARDS.filter(function (x) { return x.k === m.k; })[0].name + '</b>';
    case 'first': return 'opens with <b>' + esc(OH.CORPS[G.pl[p].corp].name) + '</b>'; case 'sell': return 'sells ' + m.ids.length + ' card' + (m.ids.length > 1 ? 's' : ''); case 'pass': return 'passes'; case 'end': return 'ends the turn'; case 'buy': return 'buys ' + (m.ids || []).length + ' cards'; case 'draft': return 'takes a card';
  } return '';
}
// what a stretch of events changed, for the sentence and the rings
function tally(ev, p) {
  var o = [], sum = {}, add = function (k, n) { sum[k] = (sum[k] || 0) + n; }, lost = [];
  ev.forEach(function (e) {
    if (e.k === 'tr') { if (e.p === p) add('tr', e.n); } else if (e.k === 'temp') { add('temp', 1); if (e.p === p) add('tr', 1); } else if (e.k === 'oxy') { add('oxy', 1); if (e.p === p) add('tr', 1); }
    else if (e.k === 'sister') add('sis', 1); else if (e.k === 'settle') o.push('settles on ' + OH.MAP.OUT[e.o].name); else if (e.k === 'trade') { } else if (e.k === 'fleet') o.push('one more ship');
    else if (e.by !== undefined && e.k !== 'loot') lost.push((e.p === p ? (p ? 'loses itself' : 'you lose') : e.p ? who(e.p) + ' loses' : '<b>you lose</b>') + ' ' + -e.n + ' ' + (e.k === 'prod' ? resName(e.r, 1) + ' production' : resName(e.r, e.n)));
    else if (e.p !== p) { if (e.k === 'gain' && e.n) lost.push(who(e.p) + ' get' + (e.p ? 's ' : ' ') + e.n + ' ' + resName(e.r, e.n)); }
    else if (e.k === 'prod') add('P' + e.r, e.n); else if (e.k === 'gain') add('G' + e.r, e.n); else if (e.k === 'draw') add('draw', e.n); else if (e.k === 'res') if (e.n > 0) o.push('+' + e.n + ' ' + (OH.card(e.id).res || '') + ' on ' + esc(OH.card(e.id).name));
    else if (e.k === 'loot') lost.push((e.p === p ? (p ? 'loses itself' : 'you lose') : e.p ? who(e.p) + ' loses' : '<b>you lose</b>') + ' ' + e.n + ' ' + OH.card(e.id).res + ' from ' + esc(OH.card(e.id).name)); else if (e.k === 'claim') o.push('marks a space'); else if (e.k === 'reveal') o.push('turns over ' + esc(C[e.id].name) + (e.ok ? ', a find' : ', nothing'));
    else if (e.k === 'tile') { o.push(e.t === 'special' ? 'a special tile' : e.t === 'ocean' ? 'an ocean' : 'a ' + e.t); (e.gains || []).forEach(function (g) { if (/mc$/.test(g)) add('Gmc', parseInt(g, 10)); else if (g === 'card') add('draw', 1); else add('G' + g, 1); }); }
  });
  for (var k in sum) if (sum[k]) { var n = sum[k]; o.push(k === 'tr' ? '+' + n + ' rating' : k === 'temp' ? 'temperature up' + (n > 1 ? ' ' + n + ' steps' : '') : k === 'oxy' ? 'oxygen up' + (n > 1 ? ' ' + n + ' steps' : '') : k === 'sis' ? 'Zohra up' + (n > 1 ? ' ' + n + ' steps' : '') : k === 'draw' ? '+' + n + ' card' + (n > 1 ? 's' : '') : sgn(n) + ' ' + (k[0] === 'P' ? resName(k.slice(1), 1) + ' production' : resName(k.slice(1), n))); }
  return o.concat(lost).join(', ');
}
function rings(ev, mover) {
  ev.forEach(function (e) {
    if (e.k === 'tile') { UI.ring['s:' + e.s] = 1; UI.fresh = e.s; } if (e.k === 'temp') UI.ring.temp = 1; if (e.k === 'oxy') UI.ring.oxy = 1; if (e.k === 'sister') UI.ring.sister = 1; if (e.p === 0 && mover && (e.k === 'prod' || e.k === 'gain')) UI.ring['r:' + e.r] = 1; if (mover) UI.ring['p:' + mover] = 1; if (e.k === 'res' && e.p === 0) UI.ring['c:' + e.id] = 1;
  });
}
function floats(ev, by) {
  var i = 0, on = {}; ev.forEach(function (e) {
    var h = null, at = null;
    if (e.k === 'prod' || e.k === 'gain') { if (!e.n) return; at = e.p ? '[data-riv="' + e.p + '"]' : '.well.' + e.r; h = sgn(e.n) + ' ' + A.cube(e.r) + (e.k === 'prod' ? ' each round' : ''); }
    if (e.k === 'temp') { at = '#rt'; h = e.down ? '-2 steps' : '+1 step ' + (e.p < 0 ? '' : chip(e.p, '+1 rating')); } if (e.k === 'oxy') { at = '#ro'; h = '+1 step ' + (e.p < 0 ? '' : chip(e.p, '+1 rating')); } if (e.k === 'sister') { at = L.wide ? '.sisb' : '.sisc'; h = '+1 step'; } if (e.k === 'tr') { at = e.p ? '[data-riv="' + e.p + '"]' : '#syou'; h = '+' + e.n + ' rating'; } if (e.k === 'draw' && e.n && !e.p) { at = '#hand'; h = '+' + e.n + ' card' + (e.n > 1 ? 's' : ''); }
    if (e.k === 'tile' && e.gains.length) { at = '[data-s="' + e.s + '"]'; h = e.gains.map(function (g) { return /mc$/.test(g) ? '+' + A.cube('mc', parseInt(g, 10)) : g === 'card' ? '+1 card' : '+' + A.cube(g); }).join(' '); }
    if (h) { var up = on[at] = (on[at] || 0) + 1; setTimeout(function () { var m = mid(at); floatAt([m[0], m[1] - 46 * (up - 1)], h, e.n < 0); }, 150 * i++); }   // two gains at one place stand above each other
  });
  if (ev.some(function (e) { return e.k === 'tile'; })) sfx('tile'); else if (ev.some(function (e) { return e.k === 'temp' || e.k === 'oxy' || e.k === 'tr'; })) sfx('up');
}
function evs(f) { OH.G.ev = []; var ok = f(), e = OH.G.ev.slice(); return ok ? e : null; }
// ---------- my moves ----------
function act(m) {
  if (UI.busy || OH.sideToAct() !== 0) return false;
  var G = OH.G, before = snap(), deck = G.deck.length, ph = G.phase, fromPend = !!G.pending, spent = {}, hand = m.t === 'play' ? document.querySelector('#hand [data-card="' + m.id + '"]') : null, at = hand ? mid(hand) : null, wasIncome = snapWells();
  UI.ring = {}; UI.idea = null; UI.note = '';
  var allPassed = m.t === 'pass' && G.pl.every(function (P, i) { return i === 0 || P.passed; }), ev = evs(function () { return OH.performMove(m); });
  if (!ev) { sfx('bad'); return false; }
  G = OH.G; UI.sel = null; UI.hold = null;
  if (ph === 'action') { if (G.deck.length !== deck || m.t === 'pass') UI.undo = []; else if (!fromPend) UI.undo.push(before); }
  if (m.t !== 'end' && m.t !== 'pass') UI.steps = [];
  if (UI.fg) fgSeen(m);
  if (m.t === 'play') { sfx('card'); flyHTML(A.face(C[m.id], { cost: OH.cardCost(0, m.id) }), at || [L.W / 2, L.H], L.wide ? mid('#mine') : mid('#me')); }
  else sfx(m.t === 'std' || m.t === 'mile' || m.t === 'award' ? 'coin' : 'tap');
  if (m.t === 'mile') floatAt(L.wide ? '#goals' : '#sg', '+5 points'); rings(ev, 0); UI.ring = Object.keys(UI.ring).reduce(function (o, k) { if (k[0] === 's') o[k] = 1; return o; }, {});
  render(); if (!allPassed) floats(ev, 0); save();
  next(allPassed ? wasIncome : null); return true;
}
function snapWells() { var G = OH.G; return G.pl.map(function (P) { return { tr: P.tr, prod: Object.assign({}, P.prod), mc: P.mc, steel: P.steel, ti: P.ti, plant: P.plant, energy: P.energy, heat: P.heat }; }); }
function undo() { if (!UI.undo.length) return; RUN++; if (hurry) hurry(); OH.G = JSON.parse(UI.undo.pop()); UI.busy = false; UI.sel = null; UI.ring = {}; UI.note = 'Taken back.'; sfx('tap'); render(); next(); }
// ---------- who is next ----------
async function next(harvestFrom) {
  var run = ++RUN, G = OH.G;
  if (harvestFrom && G.phase !== 'action') { UI.busy = true; if (!await harvest(harvestFrom, run)) return; UI.busy = false; render(); }
  if (G.over) { theEnd(); return; }
  var p = OH.sideToAct();
  if (p === 0) { UI.busy = false; render(); mine(); return; }
  UI.busy = true; render();
  if (G.phase === 'action' && UI.undo.length) { setLine('Your turn is done.', [['undo', 'Undo', '']]); if (!await rest(1100, run)) return; }
  UI.undo = [];
  var solo = P0().passed, n0 = 0, t0 = Date.now();
  while (!G.over && (p = OH.sideToAct()) > 0) {
    if (G.phase !== 'action' && G.phase !== 'final' && G.phase !== 'openers' && G.phase !== 'solar') { OH.performMove(OHAI.decide(UI.lv)); continue; }
    var inc = snapWells(), m = OHAI.decide(UI.lv), say = moveSay(m, p), ev = evs(function () { return OH.performMove(m); }) || [], act0 = m;
    if (m.t === 'bot') { var ls = loneSay(ev); say = ls.say; act0 = { t: 'bot', id: ls.id }; }
    while (G.pending && G.pending.p === p && (G.phase !== 'solar' || m.t === 'gov')) { var mv = OHAI.decide(UI.lv); evAdd(ev, mv); }
    if (m.t === 'end' || m.t === 'done') continue;
    var harvestNow = m.t === 'pass' && G.phase !== 'action', cut = ev.findIndex(function (e) { return e.k === 'production' || e.k === 'council'; }), ev1 = cut >= 0 ? ev.slice(0, cut) : ev, t = tally(ev1, p), text = who(p) + ' ' + say + (t ? ': ' + t : '') + '.';
    rings(ev1, p); UI.steps.push({ p: p, text: text, short: act0.t === 'bot' || m.t === 'play' || m.t === 'act' ? esc(OH.card(act0.id).name) : m.t === 'std' ? { power: 'power plant', asteroid: 'comet', aquifer: 'ocean', greenery: 'greenery', city: 'city' }[m.k] : { green: 'greenery', heat: 'heat', mile: 'a goal', award: 'a prize', sell: 'sold cards', pass: 'passed' }[m.t] || '', id: act0.id, k: act0.t === 'std' || act0.t === 'green' || act0.t === 'heat' ? act0.k || act0.t : null, ring: Object.assign({}, UI.ring) });
    if (!harvestNow) render(); showMove(UI.steps[UI.steps.length - 1]); floats(ev1, p); sfx(m.t === 'play' ? 'card' : 'tap');
    var ms = solo ? Math.max(350, Math.min(REST[UI.speed], (9000 - (Date.now() - t0)) / 3)) : m.t === 'pass' ? 900 : REST[UI.speed];
    setLine(text, UI.speed === 'wait' && !solo ? [['hurry', 'Go on', 'go']] : solo ? [['skip', 'Skip', '']] : []);
    if (UI.speed === 'wait' && !solo) { if (!await rest(6e5, run)) return; } else if (!await rest(UI.skip ? 0 : ms, run)) return;
    hideMove();
    if (harvestNow) { if (!await harvest(inc, run)) return; }
    save();
  }
  UI.skip = false; UI.busy = false; if (run !== RUN) return;
  if (G.over) { theEnd(); return; } render(); mine();
}
function evAdd(ev, m) { OH.G.ev = []; OH.performMove(m); [].push.apply(ev, OH.G.ev); }
function showMove(s) {
  var el = $('show'), r = document.querySelector('[data-riv="' + s.p + '"]'); if (!r) return; r = r.getBoundingClientRect(); var c = s.id && OH.card(s.id);
  if (!c) { hideMove(); return; } el.innerHTML = A.face(c, { flat: 1 }); el.classList.add('on');   // the line below says it in words
  el.style.top = r.bottom + 8 + 'px'; if (L.wide) el.style.left = Math.max(10, Math.min(L.W - 260, OH.G.pl.length > 2 ? r.left : L.W * .5 - L.R * 1.12 - 200)) + 'px'; else { el.style.left = '8px'; }
}
function hideMove() { $('show').classList.remove('on'); }
async function again() { var run = ++RUN, st = UI.steps.slice(), keep = UI.ring; UI.busy = true; for (var i = 0; i < st.length; i++) { UI.ring = st[i].ring; render(); showMove(st[i]); setLine(st[i].text, [['skip', 'Skip', '']]); if (!await rest(UI.skip ? 0 : 1500, run)) return; hideMove(); } UI.skip = false; UI.ring = keep; UI.busy = false; next(); }
// ---------- the harvest: cubes roll into everybody's mat ----------
async function harvest(from, run) {
  var a = from[0], v = { prod: a.prod, mc: a.mc, steel: a.steel, ti: a.ti, plant: a.plant, energy: 0, heat: a.heat + a.energy }, inc = { mc: a.tr + a.prod.mc, steel: a.prod.steel, ti: a.prod.ti, plant: a.prod.plant, energy: a.prod.energy, heat: a.prod.heat };
  UI.ring = {}; UI.undo = []; if (UI.win) closeWin(); render(Object.assign({}, v, { energy: a.energy, heat: a.heat }));
  setLine('Harvest: ' + a.tr + ' rating ' + (a.prod.mc < 0 ? '- ' + -a.prod.mc : '+ ' + a.prod.mc) + ' production = ' + inc.mc + ' credits', [], a.energy ? a.energy + ' unused energy turns into heat.' : '');
  if (a.energy) { for (var k = 0; k < Math.min(a.energy, 6); k++) (function (k) { setTimeout(function () { flyHTML(A.cube('energy'), mid('.well.energy'), mid('.well.heat'), 700, 'roll'); }, k * 80); })(k); if (!await rest(1000, run)) return false; myMat(v); }
  RL.forEach(function (r, i) {
    var n = inc[r]; if (n <= 0) return; var cubes = r === 'mc' ? Math.min(10, Math.ceil(n / 5)) : Math.min(n, 8);
    for (var j = 0; j < cubes; j++) (function (j) { setTimeout(function () { if (run !== RUN) return; var to = mid('.well.' + r); flyHTML(A.cube(r, r === 'mc' ? (n >= 5 ? 5 : n) : undefined), [to[0] + (Math.random() * 160 - 80), to[1] - 200 - Math.random() * 90], [to[0] + (Math.random() - .5) * 26, to[1]], 820, 'roll'); sfx(r === 'mc' ? 'coin' : 'cube'); }, i * 160 + j * 90); })(j);
    setTimeout(function () { var e = document.querySelector('[data-n="' + r + '"]'); if (e && run === RUN) { e.textContent = v[r] + n; floatAt('.well.' + r, '+' + n + ' ' + A.cube(r)); } }, i * 160 + 850);
  });
  OH.others(0).forEach(function (p) { setTimeout(function () { if (run === RUN) !loneOn(p) && floatAt('[data-riv="' + p + '"]', '+' + A.cube('mc', from[p].tr + from[p].prod.mc) + RL.slice(1).map(function (r) { return from[p].prod[r] > 0 ? ' +' + from[p].prod[r] + A.cube(r) : ''; }).join('')); }, 500 + p * 200); });
  if (!await rest(3400, run)) return false; render(); return rest(500, run);
}
// ---------- my turn ----------
function stake() {   // one true sentence about the table: what threatens me, what is close. Never a move.
  var G = OH.G, left = OHAI.left(G), o = [];
  if (G.solo && G.opts.goal63) return 'Rating ' + P0().tr + ' of 63, ' + (OH.gens() + 1 - G.gen) + ' generations to go.';
  if (G.solo) return left ? left + ' steps to go in ' + (OH.gens() + 1 - G.gen) + ' generations.' : 'The planet is ready. Now collect points.';
  if (!left) return 'The planet is finished: last generation.';
  if (Object.keys(G.milestones).length < 3) OH.MAP.MILESTONES.forEach(function (m) { if (G.milestones[m.k] !== undefined) return; var me = OH.mileMetric(0, m.m); OH.others(0).forEach(function (p) { var v = OH.mileMetric(p, m.m); if (v >= m.need) o.push([9, who(p) + ' can claim ' + m.name + ' now.']); else if (v === m.need - 1 && m.k !== 'terra') o.push([6, who(p) + ' is one short of ' + m.name + '.']); }); if (me < m.need && me >= m.need - 1 && m.k !== 'terra') o.push([5, 'You are one short of ' + m.name + '.']); });
  if (left <= 8) o.push([8, left === 1 ? 'One more step and the planet is finished.' : 'Only ' + left + ' steps until the planet is finished.']);
  if (G.temp === -26 || G.temp === -22) o.push([3, 'The next temperature step also gives 1 heat production.']); if (G.temp === -2) o.push([7, 'The next temperature step also brings an ocean.']); if (G.oxy === 7) o.push([7, 'The next oxygen step also warms the planet.']);
  if (P0().energy > 0) o.push([1, 'Unused energy turns into heat at the harvest.']);
  var s = OH.G.pl.map(function (P, i) { return OH.score(i).total; }), best = Math.max.apply(null, s.slice(1)); o.push([2, s[0] > best ? 'You lead by ' + (s[0] - best) + '.' : s[0] < best ? who(s.indexOf(best, 1)) + ' leads by ' + (best - s[0]) + '.' : 'You are level.']);
  o.sort(function (a, b) { return b[0] - a[0]; }); return o[0][1];
}
function mine() {
  var G = OH.G, pd = G.pending; hideMove(); if (idleT) clearTimeout(idleT);
  if (pd) {
    if (pd.h === 'dry') { closeWin(); setLine(UI.sel ? 'Take this ocean away?' : 'Dry season: touch the ocean that goes.', UI.sel ? [['dry', 'Take it away', 'go']] : []); }
    else if (TOUCH[pd.h]) { closeWin(); setLine(UI.sel ? spaceSay(UI.sel) : from(pd.d) + TOUCH[pd.h][0], (UI.undo.length ? [['undo', 'Undo', '']] : []).concat(UI.sel ? [['touch', TOUCH[pd.h][1], 'go']] : [])); }
    else if (pd.h === 'place') { closeWin(); var t = { ocean: 'an ocean', city: 'a city', greenery: 'a greenery', special: 'a special tile', claim: 'your mark' }[pd.d.t]; if (pd.d.spaces.length === 1) { act({ t: 'place', s: pd.d.spaces[0] }); return; } setLine(UI.sel ? spaceSay(UI.sel) : (pd.d.src === 'bonus' ? 'Bonus for reaching 0°: place an ocean.' : pd.d.gov ? 'For the council: place an ocean. It pays nobody.' : 'Place ' + t + ' on a lit space.'), (UI.undo.length ? [['undo', 'Undo', '']] : []).concat(UI.sel ? [['place', 'Place here', 'go']] : [])); if (UI.fg) fgPlace(pd.d.t); }
    else if (pd.h === 'target') openWin('Who loses ' + (pd.d.op === 'rprod' ? pd.d.n : 'up to ' + pd.d.n) + ' ' + resName(pd.d.r, pd.d.op === 'rprod' ? 1 : pd.d.n) + (pd.d.op === 'rprod' ? ' production' : '') + '?', takeRow(pd.d) + '<div class="seg" style="flex-direction:column">' + pd.d.who.map(function (q) { var P = G.pl[q], h = pd.d.op === 'rprod' ? P.prod[pd.d.r] : P[pd.d.r]; return '<button class="row wood" data-target="' + q + '" style="min-height:58px;' + pc(q) + '">' + (q ? A.portrait(q) : '<span class="ch">You</span>') + '<b>' + (q ? who(q) : 'Myself') + '</b><span class="nx">has ' + h + ', then ' + Math.max(pd.d.op === 'rprod' && pd.d.r === 'mc' ? -5 : 0, h - (pd.d.op === 'rprod' ? pd.d.n : askN(pd.d))) + ' ' + A.cube(pd.d.r) + '</span></button>'; }).join('') + (pd.d.may ? '<button class="row wood" data-target="-1" style="min-height:58px"><b>Nobody</b></button>' : '') + '</div>', '', { stay: true, k: 'ask' });
    else if (pd.h === 'pickres') openWin(!pd.d.kind ? 'Which card gets ' + pd.d.n + ' more?' : 'Which card gets ' + pd.d.n + ' ' + pd.d.kind + (pd.d.n > 1 ? 's' : '') + '?', '<div class="kc">' + pd.d.cards.map(function (id) { return mini(0, id); }).join('') + '</div>', '', { stay: true, k: 'pick' });
    else askWin(pd.h, pd.d);
    return;
  }
  if (G.phase === 'openers') { openerWin(P0().openers, 'Play a head start', 'Which one first? You play them all, free.'); return; }
  if (G.phase === 'setup') return setupWin(); if (G.phase === 'draft') { if (G.draft.hands[0].length === 1) { act({ t: 'draft', id: G.draft.hands[0][0] }); return; } return draftWin(); } if (G.phase === 'research') return buyWin();
  if (G.phase === 'final') { setLine(P0().plant < OH.greenCost(0) ? 'The planet is finished. You have ' + P0().plant + ' of ' + OH.greenCost(0) + ' plants for a last greenery.' : 'Last chance: ' + OH.greenCost(0) + ' plants make a greenery.', OH.validMoves().some(function (m) { return m.t === 'green'; }) ? [['done', 'Finish', ''], ['green', 'Plant', 'go']] : [['done', 'Count the points', 'go']]); return; }
  myLine();
}
// questions answered on the map: what the line says, what the button says
var TOUCH = { gardencity: ['touch the greenery that becomes a city.', 'City here'], cathedral: ['touch a city for the bell tower.', 'Build it here'], camp: ['touch the land for the camp.', 'Camp here'], campstep: ['touch the next place for the camp.', 'Move here'] };
// the questions a card can ask, each as one window with the things themselves to touch
function from(d) { return d.src && OH.card(d.src) ? esc(OH.card(d.src).name) + ': ' : ''; }
function askN(d) { if (!UI.ask || UI.ask.d !== d) UI.ask = { d: d, on: {}, n: d.max || d.n }; return UI.ask.n; }   // how many I take: all to begin with
function takeRow(d) { return d.n > 1 && d.op !== 'rprod' ? '<div class="pay"><button class="btn" data-amt="-1" aria-label="Less">-</button><b>' + askN(d) + '</b><button class="btn" data-amt="1" aria-label="More">+</button><span>how many</span></div>' : ''; }
function askWin(h, d) {
  if (h === 'party' || h === 'deleg') { councilAsk(h, d); setLine(from(d) + 'choose.', []); return; }
  if (/^(settle|newtile|freetrade|marker)$/.test(h)) { outAsk(h, d); setLine(from(d) + 'choose an outpost.', []); return; }
  var P = P0(), c = OH.card(d.src) || {}, o = { peek: true, stay: true, k: 'q' + h, w: 900 }, deal = function (l, at, note) { return '<div class="deal" style="--dw:' + (L.wide ? 170 : dw(2)) + 'px">' + l.map(function (x) { var id = x.id || x; return '<button class="dc' + (UI.ask.on[id] ? ' on' : '') + '" data-' + at + '="' + (x.id ? x.p + ',' + id : id) + '">' + A.face(OH.card(id), { flat: 1, n: x.id ? OH.G.pl[x.p].res[id] : 0 }) + '<span class="say">' + (note ? note(x) : say(OH.card(id))) + '</span></button>'; }).join('') + '</div>'; };
  askN(d);
  if (h === 'choose') openWin(from(d) + 'choose one', '<div class="seg" style="flex-direction:column;align-items:stretch">' + d.ok.map(function (i) { return '<button class="row wood" data-choose="' + i + '" style="min-height:60px"><span class="sy">' + A.opsSym(d.opts[i], c) + '</span><b>' + esc(opsSay(d.opts[i], c)) + '</b></button>'; }).join('') + '</div>', '', o);
  else if (h === 'tuck' || h === 'tuckmore') openWin(from(d) + (h === 'tuck' ? 'which card waits here?' : 'which card gets twice the cubes?'), deal(d.list, 'pk', function (x) { return h === 'tuck' ? say(OH.card(x)) : '<b>' + P.tuck[x] + ' cubes, then ' + 2 * P.tuck[x] + '.</b>'; }), '', o);
  else if (h === 'backevents') openWin(from(d) + 'take back which event?', deal(d.list, 'pk'), '<span class="sp">' + (d.n > 1 ? 'Up to 2.' : 'One more.') + '</span><button class="btn" data-pk="">Enough</button>', o);
  else if (h === 'merge') openWin(from(d) + 'your second company', '<p>You get its credits, then you pay 42.</p>' + deal(d.list, 'pk', function (x) { return '<b>' + OH.card(x).mc + ' credits.</b> ' + say(OH.card(x)); }), '', Object.assign(o, { w: 1100 }));
  else if (h === 'sue') openWin(from(d) + 'against whom?', '<div class="seg" style="flex-direction:column">' + d.list.map(function (q) { return '<button class="row wood" data-pk="' + q + '" style="min-height:58px;' + pc(q) + '">' + A.portrait(q) + '<b>' + who(q) + '</b><span class="nx">has ' + OH.G.pl[q].mc + ' ' + A.cube('mc') + '</span></button>'; }).join('') + '</div>', '', Object.assign(o, { w: 560 }));
  else if (h === 'twostd') openWin(from(d) + (d.left > 1 ? 'first project' : 'second project'), '<p>You have ' + OH.cash(0) + ' credits.</p><div class="seg" style="flex-direction:column;align-items:stretch">' + PRJ.filter(function (p) { return d.list.indexOf(p[0]) >= 0; }).map(function (p) { return '<button class="row wood" data-pk="' + p[0] + '" style="min-height:50px"><span class="ii">' + A.gl(p[2] === 'power' ? 'energy' : p[2]) + '</span><span>' + p[1] + '</span><span class="nx">' + A.cube('mc', OH.stdCost(0, p[0])) + '</span></button>'; }).join('') + '</div>', '', Object.assign(o, { w: 560 }));
  else if (h === 'amount' && /^(watt|buywatt|keepwatt)$/.test(d.what)) { var nw = UI.ask.n, W = { watt: ['spend how much energy?', 'energy: look at ' + nw + ' card' + (nw === 1 ? '' : 's') + ', keep 1', 'Look'], buywatt: ['how much energy?', 'energy for ' + nw * d.price + ' credits', 'Buy'], keepwatt: ['Keep energy?', 'energy kept, ' + (d.max - nw) + ' turns into heat', nw ? 'Keep ' + nw : 'All to heat'] }[d.what]; openWin(from(d) + W[0], '<div class="pay" style="font-size:1.2em"><button class="btn" data-amt="-1" aria-label="Less">-</button><b>' + nw + '</b><button class="btn" data-amt="1" aria-label="More">+</button><span>' + A.cube('energy') + ' ' + W[1] + '</span></div>', '<span class="sp">of ' + d.max + '</span><button class="btn go" data-amtgo="1">' + W[2] + '</button>', Object.assign(o, { w: 520 })); }
  else if (h === 'amount' && d.what === 'heat') openWin('Pay ' + d.need + ' heat', '<p>Each ' + d.r + ' on ' + esc(c.name) + ' counts as 2 heat.</p><div class="pay" style="font-size:1.2em"><button class="btn" data-amt="-1" aria-label="Less">-</button><b>' + UI.ask.n + '</b><button class="btn" data-amt="1" aria-label="More">+</button><span>' + A.kindIcon(d.r) + ' ' + d.r + 's<br>and ' + Math.max(0, d.need - 2 * UI.ask.n) + ' ' + A.cube('heat') + '</span></div>', '<span class="sp"></span><button class="btn go" data-amtgo="1">Pay</button>', Object.assign(o, { w: 520 }));
  else if (h === 'amount') { var a = d.what === 'prod' ? ' production' : ''; openWin(from(d) + 'how much?', '<div class="pay" style="font-size:1.2em"><button class="btn" data-amt="-1" aria-label="Less">-</button><b>' + UI.ask.n + '</b><button class="btn" data-amt="1" aria-label="More">+</button><span>' + (d.what === 'card' ? A.kindIcon(d.r) + ' ' + d.r + (UI.ask.n > 1 ? 's' : '') : A.cube(d.r) + ' ' + A.RES[d.r].name + a) + '<br>becomes ' + UI.ask.n * (d.each || 1) + ' ' + resName(d.to, a ? 1 : UI.ask.n * (d.each || 1)) + a + '</span></div>', '<span class="sp">of ' + d.max + '</span><button class="btn go" data-amtgo="1">Turn ' + UI.ask.n + '</button>', Object.assign(o, { w: 520 })); }
  else if (h === 'keep') { var n = Object.keys(UI.ask.on).filter(function (k) { return UI.ask.on[k]; }).length, dear = d.pay && OH.cash(0) < d.pay; if (d.pay) openWin(from(d) + 'the top card', deal(d.cards, 'look'), '<button class="btn" data-keepgo="0">Drop it</button><span class="sp">' + (dear ? 'You have only ' + OH.cash(0) + '.' : '') + '</span><button class="btn go" data-keepgo="1"' + (dear ? ' disabled' : '') + '>Buy for ' + d.pay + '</button>', Object.assign(o, { w: 520 })); else openWin(from(d) + 'keep ' + d.keep, deal(d.cards, 'pickc'), '<span class="sp">' + n + ' of ' + d.keep + ' chosen. The rest is dropped.</span><button class="btn go" data-keepgo="1"' + (n === d.keep ? '' : ' disabled') + '>Keep</button>', o); }
  else if (h === 'hand') openWin(from(d) + (d.must ? 'drop a card' : 'drop a card to draw one?'), deal(P.hand, 'drop'), '<span class="sp">Touch the card you give up.</span>' + (d.must ? '' : '<button class="btn go" data-drop="">Keep all</button>'), o);
  else if (h === 'gov') openWin(d.src ? from(d) + 'raise one' : 'For the government: raise one', '<p>' + (d.src ? '' : 'You are first player. ') + 'Nobody gets rating or a bonus for this step.</p><div class="seg" style="flex-direction:column;align-items:stretch">' + d.opts.map(function (k) { var x = { temp: ['<i class="gb temp">' + A.gl('temp') + '</i>', 'Temperature', OH.G.temp + '° to ' + (OH.G.temp + 2) + '°'], oxy: ['<i class="gb oxy">' + A.gl('oxy') + '</i>', 'Oxygen', OH.G.oxy + ' to ' + (OH.G.oxy + 1) + ' %'], ocean: [A.hx('ocean'), 'An ocean', OH.G.oceans + ' of ' + OH.OCEAN_MAX + ' lie there'], sister: [A.sis(), 'Zohra', OH.G.sister + ' to ' + (OH.G.sister + (OH.G.sister < 30 ? 2 : 1)) + ' %'] }[k]; return '<button class="row wood" data-gov="' + k + '" style="min-height:56px">' + x[0] + '<b>' + x[1] + '</b><span class="nx" style="font-weight:500">' + x[2] + '</span></button>'; }).join('') + '</div>', '', Object.assign(o, { w: 560 }));
  else if (h === 'spend') openWin(from(d) + 'take ' + d.n + ' ' + d.kind + ' from', '<div class="kc">' + d.cards.map(function (id) { return mini(0, id); }).join('') + '</div>', '', o);
  else if (h === 'again') openWin(from(d) + 'which action again?', '<div class="seg" style="flex-direction:column;align-items:stretch">' + d.list.map(function (x) { var y = OH.card(x.id); return '<button class="row wood" data-again="' + x.id + ',' + x.i + '" style="min-height:56px"><b>' + esc(y.name) + '</b><span class="nx sy">' + A.actSym(y.action[x.i], y) + '</span></button>'; }).join('') + '</div>', '', o);
  else if (h === 'copy') openWin(from(d) + 'which card works again?', deal(d.cards, 'copy'), d.may ? '<span class="sp"></span><button class="btn" data-copy="">None</button>' : '', o);
  else if (h === 'rescard') openWin(from(d) + (d.op === 'take' ? 'take 1 ' + d.kind + ' from' : 'remove up to ' + d.n + ' ' + d.kind + 's from'), (d.may ? takeRow(d) : '') + deal(d.list, 'from', function (x) { return '<b>' + (x.p ? esc(who(x.p)) : 'Mine') + '</b>: ' + OH.G.pl[x.p].res[x.id] + ' ' + d.kind + (OH.G.pl[x.p].res[x.id] > 1 ? 's' : '') + ' here'; }), d.may ? '<span class="sp"></span><button class="btn" data-from="-1,">Take nothing</button>' : '', o);
  else if (h === 'board') { var bok = OH.validMoves().length > 1; openWin(from(d) + 'this head start', deal([d.id], 'look'), '<button class="btn" data-board="0">Drop it</button><span class="sp"></span><button class="btn go" data-board="1"' + (bok ? '' : ' disabled') + '>Play for 12</button>', Object.assign(o, { w: 520 })); }
  else if (h === 'sellhand') { var sn = P.hand.filter(function (x) { return UI.ask.on[x]; }).length; openWin(from(d) + 'which cards go?', deal(P.hand, 'pickc'), '<span class="sp">' + (sn ? sn + ' for ' + sn * d.each + ' credits' : 'Touch the cards you drop.') + '</span><button class="btn go" data-sellhand="1"' + (sn ? '' : ' disabled') + '>Drop them</button>', o); }
  else if (h === 'keep' && d.any) { var kn = d.cards.filter(function (x) { return UI.ask.on[x]; }).length; openWin(from(d) + 'buy any of these?', deal(d.cards, 'pickc'), '<span class="sp">' + (kn ? kn + ' for ' + kn * d.pay + ' credits' : d.pay + ' credits each.') + '</span><button class="btn go" data-keepany="1"' + (kn * d.pay > OH.cash(0) ? ' disabled' : '') + '>' + (kn ? 'Buy' : 'Buy none') + '</button>', o); }
  else if (h === 'amount' && d.what === 'cubes') openWin(from(d) + 'how many?', '<div class="pay" style="font-size:1.2em"><button class="btn" data-amt="-1" aria-label="Less">-</button><b>' + UI.ask.n + '</b><button class="btn" data-amt="1" aria-label="More">+</button><span>' + A.kindIcon(d.r) + ' ' + d.r + (UI.ask.n > 1 ? 's' : '') + '<br>for ' + UI.ask.n + ' of one kind</span></div>', '<span class="sp">of ' + d.max + '</span><button class="btn go" data-amtgo="1">Go on</button>', Object.assign(o, { w: 520 }));
  else if (h === 'opener') openerWin(d.cards, from(d) + 'play one', 'The others are dropped.');
  else if (h === 'prize') openWin(from(d) + 'fund one prize', '<div class="seg" style="flex-direction:column;align-items:stretch">' + d.list.map(function (k) { var a = OH.MAP.AWARDS.filter(function (x) { return x.k === k; })[0]; return '<button class="row wood" data-freep="' + k + '" style="min-height:52px"><b>' + a.name + '</b><span class="nx" style="font-weight:500">' + a.text + '</span></button>'; }).join('') + '</div>', '', Object.assign(o, { w: 560 }));
  else if (h === 'playhand') openWin(from(d) + 'play a card', '<p>' + (P.next && P.next.disc ? 'It costs ' + P.next.disc + ' less.' : 'What it needs from the planet does not matter.') + '</p>' + deal(d.cards.filter(function (id) { return OH.playable(0, id); }), 'nowplay'), '<span class="sp"></span><button class="btn" data-playno="1">Play none</button>', o);
  setLine(from(d) + 'choose.', []);
}
function openerWin(l, t, p) { openWin(t, '<p>' + p + '</p><div class="deal comp few" style="--dw:' + dw(4) + 'px">' + l.map(function (id) { return dealCard(id, { d: 'opener', t: 'Play it' }); }).join('') + '</div>', '', { peek: true, stay: true, k: 'openers', w: 1400 }); setLine('Your head starts.', []); }
// an action that metal may help to pay: my own mix
function actPayWin(id, i, step) {
  var c = OH.card(id), o = c.action[i].cost.filter(function (x) { return x.pay; })[0], w = OH.worth(0, o.pay), a = UI.apay = step === undefined ? { id: id, i: i, n: OH.actPay(0, o)[o.pay] || 0 } : UI.apay; if (step && a.n + step >= 0 && a.n + step <= P0()[o.pay] && (a.n + step - 1) * w < o.n) a.n += step;
  var mc = Math.max(0, o.n - a.n * w), pay = {}; pay[o.pay] = a.n; pay.mc = mc; a.pay = pay;
  openWin(esc(c.name), '<p><b>Pay ' + o.n + ' with</b></p><div class="pay"><button class="btn" data-apay="-1" aria-label="Less">-</button><b>' + a.n + '</b><button class="btn" data-apay="1" aria-label="More">+</button><span>' + A.cube(o.pay) + ' ' + A.RES[o.pay].name + ', worth ' + w + ' each<br><small style="font-size:14px">you have ' + P0()[o.pay] + '</small></span></div><p>and <b>' + mc + ' ' + resName('mc', mc) + '</b>.</p>', '<span class="sp"></span><button class="btn go" data-apaygo="1"' + (mc > OH.cash(0) ? ' disabled' : '') + '>' + A.actSym(c.action[i], c) + '</button>', { w: 560, k: 'apay' });
}
var idleT = 0;
function myLine() {
  if (P0().first) { setLine(esc(OH.card(P0().corp).name) + ' opens the game: ' + ({ draw: 'draw ' + P0().first[0].n + ' cards.', tile: P0().first[0].t === 'greenery' ? 'place a greenery.' : 'place a city.', claim: 'mark a place.', find: 'look for cards.', openers: 'play a head start.', newtile: 'add an outpost tile.', settle: 'settle an outpost.', freeprize: 'fund a prize for free.' }[P0().first[0].op] || 'go.'), [['firstact', 'Do it', 'go']], 'This is your first action.'); return; }
  var G = OH.G, alone = OH.others(0).every(function (p) { return G.pl[p].passed; }), b = [], tell = UI.fg ? fgLine() : null, last = UI.steps.length;
  if (UI.undo.length) b.push(['undo', A.gl('undo').replace('class="gl"', 'width="22" height="22"'), '', 'Undo']); else if (last && !UI.fg) b.push(['again', L.wide ? 'Show again' : 'Again', '', 'Show the rival\'s move again']);
  b.push(['hint', A.gl('bulb').replace('class="gl"', 'width="22" height="22"'), '', 'Ask for an idea']); b.push(G.acts && !alone ? ['end', 'End turn', 'go'] : ['pass', 'Pass', '']);
  setLine(UI.note || tell || (alone && !G.solo ? (G.pl.length > 2 ? 'The others have passed' : 'Rival has passed') + ': go on, or pass.' : G.acts ? (L.wide ? 'One more action, or end your turn.' : 'One more action?') : 'Your turn. ' + stake()), b, UI.note || tell ? '' : G.acts || alone ? stake() : summary() || 'Take 1 or 2 actions.'); UI.note = '';
  if (UI.fg) fgIdle();
}
function summary() { var by = {}; UI.steps.forEach(function (s) { (by[s.p] = by[s.p] || []).push(s.short); }); return Object.keys(by).map(function (p) { return who(+p) + ': ' + by[p].join(', '); }).join('. '); }
function hint() {
  var m = OHAI.suggest(), t = '', id; if (!m) return; if (m.t === 'end' && !document.querySelector('[data-do="end"]')) m = { t: 'pass' }; id = m.id; UI.idea = m.t === 'play' ? 'card:' + id : m.t === 'std' ? 'std:' + m.k : m.t === 'act' ? 'act:' + id : null;
  var why = m.t === 'first' ? 'Your company starts with it.' : m.t === 'play' ? C[id].text : m.t === 'std' ? { city: 'It scores 1 for each greenery beside it.', power: 'Energy runs card actions, the rest turns into heat.', greenery: 'A point, and oxygen for the planet.' }[m.k] || 'Each step is +1 rating.' : m.t === 'pass' ? 'Save your credits for the next generation.' : m.t === 'mile' ? '5 points, and nobody else can have it.' : '';
  t = m.t === 'first' ? 'Begin.' : m.t === 'pass' ? 'Pass now.' : m.t === 'end' ? 'End your turn.' : m.t === 'green' ? 'Turn your plants into a greenery.' : m.t === 'heat' ? 'Turn 8 heat into temperature.' : m.t === 'play' ? 'Play ' + esc(C[id].name) + '.' : m.t === 'act' ? 'Use ' + esc(OH.card(id).name) + '.' : m.t === 'std' ? 'Buy: ' + PRJ.filter(function (p) { return p[0] === m.k; })[0][1].toLowerCase() + '.' : m.t === 'mile' ? 'Claim ' + OH.MAP.MILESTONES.filter(function (x) { return x.k === m.k; })[0].name + '.' : m.t === 'award' ? 'Fund ' + OH.MAP.AWARDS.filter(function (x) { return x.k === m.k; })[0].name + '.' : 'Sell cards you cannot use.';
  render(); myLine(); $('lt').innerHTML = 'Idea: ' + t + (why ? '<small>' + esc(why.length > 90 ? why.slice(0, why.indexOf('.') + 1) : why) + '</small>' : '');
  if (UI.idea && m.t === 'play') { var e = document.querySelector('#hand [data-card="' + id + '"]'); if (e && !L.wide) e.scrollIntoView({ inline: 'center', block: 'nearest', behavior: 'smooth' }); }
  if (m.t === 'green') ringOn('.well.plant'); if (m.t === 'heat') ringOn('.well.heat'); if (!L.wide && m.t === 'std') ringOn('#sp'); if (!L.wide && (m.t === 'mile' || m.t === 'award')) ringOn('#sg'); if (!L.wide && m.t === 'act') ringOn('#me'); if (m.t === 'pass' || m.t === 'end') ringOn('#lb .btn:last-child');
}
function ringOn(s) { var e = document.querySelector(s); if (e) e.classList.add('ring'); }
// ---------- a card in my hand, held up ----------
function whyNot(id) {
  var c = C[id], q = c.req || {}, G = OH.G, o = [];
  if (!OH.reqOk(0, c.req)) {
    [['temp', G.temp, '° temperature', 'temperature'], ['oxy', G.oxy, ' % oxygen', 'oxygen'], ['ocean', G.oceans, ' oceans', 'oceans'], ['sister', G.sister, ' % on Zohra', 'Zohra']].forEach(function (x) { var v = q[x[0]]; if (!v) return; if (v.min !== undefined && x[1] < v.min) o.push('Needs ' + v.min + x[2] + ', now ' + x[1] + '.'); if (v.max !== undefined && x[1] > v.max) o.push('Too late: only up to ' + v.max + x[2] + ', now ' + x[1] + '.'); });
    for (var t in q.tags || {}) if (OH.tagCount(0, t) < q.tags[t]) o.push('Needs ' + q.tags[t] + ' ' + t + ' tags, you have ' + OH.tagCount(0, t) + '.'); for (var r in q.prod || {}) if (P0().prod[r] < q.prod[r]) o.push('Needs ' + resName(r, 1) + ' production.');
    if (q.citiesAll && OH.cities(0, true) < q.citiesAll) o.push('Needs ' + q.citiesAll + ' cities in play, now ' + OH.cities(0, true) + '.'); if (q.greeneries && !OH.greeneries(0)) o.push('Needs a greenery of yours.'); if (q.floaters && OH.floaters(0) < q.floaters) o.push('Needs ' + q.floaters + ' floaters on your cards, you have ' + OH.floaters(0) + '.'); if (q.outposts && !OH.reqOk(0, { outposts: q.outposts })) o.push(q.outposts.max !== undefined ? 'You may have at most ' + q.outposts.max + ' outpost.' : 'Needs an outpost of yours.'); if (q.citiesMine && !OH.cities(0)) o.push('Needs a city of yours.'); if (q.tr && P0().tr < q.tr) o.push('Needs a rating of ' + q.tr + '.'); if (q.party && !OH.reqOk(0, { party: q.party })) o.push('Needs ' + OH.MAP.PARTY[q.party].name + ' in power, or 2 delegates of yours there.'); if (q.nopass && !OH.reqOk(0, { nopass: 1 })) o.push('Somebody has passed already.'); if (q.chair && G.co && G.co.chair !== 0) o.push('Only for the chairman.'); if (q.coup && !OH.reqOk(0, { coup: 1 })) o.push('You must lead a party, and the chairman must be neutral.');
  }
  if (!OH.opsPossible(0, c.play, id)) { (c.play || []).forEach(function (p) { if (p.op === 'prod' && p.n < 0 && !OH.opsPossible(0, [p], id)) o.push('Needs ' + -p.n + ' ' + resName(p.r, 1) + ' production to give up.'); if (p.op === 'rprod' && !OH.opsPossible(0, [p], id)) o.push('Nobody has ' + p.n + ' ' + resName(p.r, 1) + ' production to lose.'); if (p.op === 'tile' && !OH.opsPossible(0, [p], id)) o.push({ bonus: 'No free steel or titanium space.', bonusOwn: 'No free steel or titanium space next to a tile of yours.', nextToCity: 'No free space next to a city.', nextToGreen: 'No free space next to a greenery.', twoCities: 'No free space next to two cities.' }[p.where] || 'No space for its tile.');
      if (!OH.opsPossible(0, [p], id)) { if (p.op === 'lose') o.push('Needs ' + p.n + ' ' + resName(p.r, p.n) + ' to give up.'); if (p.op === 'swap') o.push('You have no heat production to turn.'); if (p.op === 'copyprod') o.push('No building card of yours has a production you could repeat now.'); if (p.op === 'addres') o.push('No card of yours holds anything yet.'); if (p.op === 'claim') o.push('No free land space.'); if (p.op === 'oust' || p.op === 'swapdel') o.push('No such delegate sits in the council.'); if (p.op === 'settle') o.push('No outpost has room for you.'); if (p.op === 'spend') o.push('Needs a ' + p.kind + ' on a card of yours to spend.'); if (p.op === 'drop') o.push('Needs another card in your hand to drop.'); } }); }
  var cost = OH.cardCost(0, id), pay = OH.maxPay(0, c, cost); if (pay.mc > P0().mc) o.push('Costs ' + cost + ', you are ' + (pay.mc - P0().mc) + ' credits short.'); if (!o.length && !OH.playable(0, id) && OH.toll(c.play)) o.push('The Keepers rule: each step of rating costs 3 credits more, here ' + OH.toll(c.play) + '.'); if (!o.length && !OH.playable(0, id)) o.push('The heat it needs would be spent on its price.');
  return o.join(' ');
}
function payUse(id) { var c = C[id], o = OH.payers(0, c).map(function (x) { return ['on:' + x.id, x.n]; }); if (c.tags.indexOf('building') >= 0) o.push(['steel', OH.steelVal(0)]); if (c.tags.indexOf('space') >= 0) o.push(['ti', OH.tiVal(0)]); if (OH.effects(0).some(function (x) { return OH.kindOf(x.e) === 'heatAsMc'; })) o.push(['heat', 1]); return o.filter(function (x) { return payHave(x[0]) > 0; }); }
function payHave(k) { return k === 'on:plant' ? P0().plant : /^on:/.test(k) ? P0().res[k.slice(3)] || 0 : P0()[k]; }
function payName(k) { if (k === 'on:plant') return A.cube('plant') + ' plants'; var c = /^on:/.test(k) && OH.card(k.slice(3)); return c ? A.kindIcon(c.res) + ' ' + c.res + 's on ' + esc(c.name) : A.cube(k) + ' ' + A.RES[k].name; }
function hold(id, note) {
  var c = C[id], cost = OH.cardCost(0, id), now = OH.G.pending && OH.G.pending.h === 'playhand' && OH.G.pending.p === 0, turn = myTurn() || now, why = turn ? whyNot(id) : '', use = payUse(id);
  if (!UI.hold || UI.hold.id !== id) UI.hold = { id: id, pay: OH.maxPay(0, c, cost) };
  var pay = UI.hold.pay, left = cost; use.forEach(function (u) { left -= (pay[u[0]] || 0) * u[1]; }); pay.mc = Math.max(0, left);
  var b = '<div class="hc"><span class="big">' + A.face(c, { flat: 1, cost: cost }) + '</span><div class="tx"><p style="font-size:1.12em"><b>' + say(c) + '</b></p><p>' + A.KIND[c.type] + (c.type === 'event' ? ': its tags do not stay.' : '') + (c.tags.length ? ' ' + c.tags.map(function (t) { return A.tag(t) + ' ' + A.TAG[t][1]; }).join(' ') : '') + '</p>' + (cost < c.cost ? '<p>Costs you ' + (c.cost - cost) + ' less.</p>' : '') + (note || why ? '<p class="why">' + (note || why) + '</p>' : '') +
    (!why && turn && use.length ? '<p><b>Pay with</b></p>' + use.map(function (u) { return '<div class="pay"><button class="btn" data-pay="' + u[0] + ',-1" aria-label="Less ' + u[0] + '">-</button><b>' + (pay[u[0]] || 0) + '</b><button class="btn" data-pay="' + u[0] + ',1" aria-label="More ' + u[0] + '">+</button><span>' + payName(u[0]) + ', worth ' + u[1] + ' each<br><small style="font-size:14px">you have ' + payHave(u[0]) + '</small></span></div>'; }).join('') : '') +
    (!why && turn ? '<p>' + (use.length ? 'and ' : 'Costs ') + '<b>' + pay.mc + ' ' + resName('mc', pay.mc) + '</b>. You keep ' + (P0().mc - pay.mc) + '.</p>' : '') + '</div></div>';
  openWin(esc(c.name), b, turn ? (now ? '<button class="btn" data-do="back">Back</button>' : '<button class="btn" data-sell1="' + id + '">Sell for 1</button>') + '<span class="sp"></span><button class="btn go" data-play="' + id + '"' + (why || pay.mc > P0().mc ? ' disabled' : '') + '>Play for ' + cost + '</button>' : '', { k: 'hold', w: 760 });
}
function payStep(r, d) { var h = UI.hold, c = C[h.id], u = payUse(h.id).filter(function (x) { return x[0] === r; })[0], n = (h.pay[r] || 0) + d; if (n < 0 || n > payHave(r)) return; if (d > 0 && h.pay.mc <= 0) return; h.pay[r] = n; hold(h.id); }
// a card or tile already on the table, mine or a rival's
function look(id, p) {
  var c = OH.card(id), P = OH.G.pl[p], isAct = (c.action || []).length, mineOk = !p && myTurn(), b = '<div class="hc"><span class="big">' + A.face(c, { flat: 1, n: P.res[id] }) + '</span><div class="tx"><p style="font-size:1.12em"><b>' + say(c) + '</b></p>' + (c.flavor ? '<p><i style="font-style:italic">' + esc(c.flavor) + '</i></p>' : '') + (OH.cardVP(p, id) ? '<p>Worth ' + OH.cardVP(p, id) + ' points now.</p>' : '') + (isAct && P.used[id] ? '<p class="why">Used this generation. Ready again after the harvest.</p>' : '') + '</div></div>', f = '';
  if (isAct && !p) f = '<span class="sp"></span>' + c.action.map(function (a, i) { return '<button class="btn go" data-act="' + id + ',' + i + '"' + (mineOk && OH.actOk(0, id, i) ? '' : ' disabled') + '>' + A.actSym(a, c) + '</button>'; }).join('');
  openWin(esc(c.name), b, f, { k: 'look', w: 720 });
}
function sellWin() { openWin('Sell cards', '<p>Each card brings 1 credit. Selling is one action.</p><div class="deal" style="--dw:' + (L.wide ? 170 : 112) + 'px">' + P0().hand.map(function (id) { return '<button class="dc" data-pick="' + id + '">' + A.face(C[id], { flat: 1 }) + '</button>'; }).join('') + '</div>', '<span class="sp" id="cnt">Choose cards to sell.</span><button class="btn go" data-do="sell" disabled id="okb">Sell</button>', { k: 'sell', w: 1100 }); UI.pick = {}; }
// ---------- companies, buying, drafting ----------
function dealCard(id, o) { return '<button class="dc' + (o.on ? ' on' : '') + '" data-' + o.d + '="' + id + '">' + A.face(OH.card(id), { flat: 1, cost: C[id] ? OH.cardCost(0, id) : undefined }) + '<span class="say">' + (L.wide || !C[id] ? '' : '<b>' + esc(C[id].name) + '.</b> ') + say(OH.card(id)) + '</span><span class="pick">' + o.t + '</span></button>'; }
function dw(n) { return L.wide ? Math.min(Math.round(n > 4 ? Math.max(172, ((L.H * .92 - 225) / 2 - 125) / 1.42 + 16) : L.H * .24), Math.floor((L.W * .92 - 60) / n - 14)) : Math.floor((L.W - 46) / 2); }
function openerPick(P, S) {   // two of the four head starts
  var n = Object.keys(S.op).filter(function (k) { return S.op[k]; }).length, top = document.querySelector('#win .bd'), y = top && UI.win === 'keep' ? top.scrollTop : 0;
  openWin('Which two head starts?', '<p>You play both, free, before the first turn.</p><div class="deal comp few" style="--dw:' + dw(Math.max(4, P.offer.openers.length)) + 'px">' + P.offer.openers.map(function (id) { return dealCard(id, { d: 'pickop', on: S.op[id], t: S.op[id] ? 'Kept' : 'Keep' }); }).join('') + '</div>', '<button class="btn" data-do="corps">Back</button><span class="sp">' + n + ' of 2</span><button class="btn go" data-do="opok"' + (n === 2 ? '' : ' disabled') + '>Go on</button>', { peek: true, stay: true, k: 'keep', w: 2400 }); document.querySelector('#win .bd').scrollTop = y; setLine('Keep two head starts.', []);
}
function setupWin() {
  if (UI.fg && !UI.seen.aim) return fgAim();
  var P = P0(), S = UI.setup = UI.setup || { corp: null, buy: {}, op: {} };
  if (S.corp && S.step === 2 && P.offer.openers && !S.opok) return openerPick(P, S);
  if (S.corp && S.step === 2 && OH.G.solo && OH.G.out && OH.G.out.length === 4 && !S.back) { openWin('Which outpost goes back?', '<p>You keep three of these four.</p><div class="outs">' + OH.G.out.map(function (t) { return outTileHTML(t, '<button class="btn" data-oback="' + t.k + '">Give back</button>'); }).join('') + '</div>', '<button class="btn" data-do="corps">Back</button>', { peek: true, stay: true, k: 'keep', w: 1240 }); setLine('Give one outpost back.', []); return; }
  if (!S.corp || S.step !== 2) { openWin('Choose your company', '<p>It gives you your first credits and one power for the whole game.</p><div class="deal comp" style="--dw:' + (L.wide ? Math.round(Math.min(L.W * .21, L.H * .36)) : L.W - 32) + 'px">' + P.offer.corps.map(function (id) { return dealCard(id, { d: 'corp', t: OH.CORPS[id].mc + ' credits' + (OH.CORPS[id].beginner ? ', all cards free' : '') }); }).join('') + '</div>', '', { stay: true, k: 'corp', w: 2400 }); setLine('Choose your company.', []); return; }
  var free = OH.CORPS[S.corp].beginner, n = free ? P.offer.cards.length : Object.keys(S.buy).filter(function (k) { return S.buy[k]; }).length, pr = OH.buyPrice(0, S.corp), mc = OH.CORPS[S.corp].mc - (free ? 0 : pr * n);
  openKeep(free ? 'Your first cards, all free' : 'Which cards do you keep?', free ? 'A plain start: all ten are yours.' : 'Each costs ' + pr + ' credits. The rest is gone.', P.offer.cards, S.buy, '<button class="btn" data-do="corps">Back</button><span class="sp">' + n + ' card' + (n === 1 ? '' : 's') + ', ' + mc + ' credits left to play them</span><button class="btn go" data-do="found"' + (mc < 0 ? ' disabled' : '') + '>Start</button>', free); setLine('Choose your first cards.', []);
}
function openKeep(t, p, ids, sel, foot, fixed) {
  var bd = document.querySelector('#win .bd'), top = bd && UI.win === 'keep' ? bd.scrollTop : 0, n = ids.length, ten = n > 5 && L.wide && L.W >= 1700;
  openWin(t, '' + (p.indexOf('<div') === 0 ? p.replace('</div>', '</div><p>') : '<p>' + p) + '</p><div class="deal comp few' + (ten ? ' ten' : '') + '" style="--dw:' + (ten ? Math.floor((L.W * .92 - 60) / 5 - 14) : dw(n > 5 ? 5 : Math.max(n, 4))) + 'px">' + ids.map(function (id) { return dealCard(id, { d: 'keep', on: sel[id] || fixed, t: fixed || sel[id] ? 'Kept' : 'Keep for ' + OH.buyPrice(0, OH.G.phase === 'setup' ? UI.setup.corp : undefined) }); }).join('') + '</div>', foot, { peek: true, stay: true, k: 'keep', w: 2400 }); document.querySelector('#win .bd').scrollTop = top;
}
function buyWin() {
  var P = P0(), S = UI.buy = UI.buy && UI.buy.gen === OH.G.gen ? UI.buy : { gen: OH.G.gen, sel: {} }, n = P.research.filter(function (id) { return S.sel[id]; }).length;
  if (UI.fg && UI.fg < 4 && fgStageEnd()) return; var pr = OH.buyPrice(0);
  openKeep('Generation ' + OH.G.gen + ': new cards', newsHTML() + 'Take none, some or all. Each costs ' + pr + ' credits.', P.research, S.sel, '<span class="sp">' + (n ? n + ' for ' + pr * n + ', ' : '') + (OH.cash(0) - pr * n) + ' credits left</span><button class="btn go" data-do="buy"' + (pr * n > OH.cash(0) ? ' disabled' : '') + '>' + (n ? 'Buy ' + n : 'Buy none') + '</button>'); setLine('New cards: which are worth 3 credits?', []);
}
function draftWin() {
  var G = OH.G, h = G.draft.hands[0], got = G.draft.picked[0], to = who(G.gen % 2 ? G.pl.length - 1 : 1);
  openWin('Generation ' + G.gen + ': take one card', (got.length ? '' : newsHTML()) + '<p>' + (h.length > 2 ? 'The others go to ' + to + '.' : 'The other goes to ' + to + ', and the last one comes to you.') + ' You buy at the end.' + '</p><div class="deal comp few" style="--dw:' + dw(4) + 'px">' + h.map(function (id) { return dealCard(id, { d: 'draft', t: 'Take it' }); }).join('') + '</div>' + (got.length ? '<p style="margin-top:10px"><b>Taken so far:</b> ' + got.map(function (id) { return esc(C[id].name); }).join(', ') + '</p>' : ''), '', { peek: true, stay: true, k: 'draft', w: 2400 }); setLine('Take one card, pass the rest on.', []);
}
function peek() { $('win').classList.remove('on'); $('shade').classList.remove('on'); setLine('Look around. The cards wait.', [['back', 'Back to the cards', 'go']]); }
// ---------- goals, prizes, projects, tables of others ----------
function goalWin(k) {
  var m = OH.MAP.MILESTONES.filter(function (x) { return x.k === k; })[0], G = OH.G, o = G.milestones[k], ok = myTurn() && OH.mileOk(0, k), me = OH.mileMetric(0, m.m), full = Object.keys(G.milestones).length >= 3, why = o !== undefined ? 'Taken by ' + who(o) + '.' : full ? 'Three goals are claimed. No more this game.' : me < m.need ? 'You have ' + me + ' of ' + m.need + ' ' + m.short + '.' : OH.cash(0) < OH.goalCost(0, 'mile', k) ? 'Claiming costs ' + OH.goalCost(0, 'mile', k) + ' credits.' : !myTurn() ? 'On your turn.' : '';
  openWin(m.name, '<p style="font-size:1.12em"><b>' + m.text + '.</b> The first to pay ' + (m.cost || 8) + ' credits for it gets 5 points.</p><p>' + G.pl.map(function (P, i) { return chip(i, who(i)) + ' ' + OH.mileMetric(i, m.m); }).join('   ') + '</p><p>Only three goals can be claimed.</p>' + (why ? '<p class="why">' + why + '</p>' : ''), '<span class="sp"></span><button class="btn go" data-claim="' + k + '"' + (ok ? '' : ' disabled') + '>Claim for ' + OH.goalCost(0, 'mile', k) + '</button>', { w: 560 });
}
function prizeWin(k) {
  var a = OH.MAP.AWARDS.filter(function (x) { return x.k === k; })[0], G = OH.G, f = G.awards.indexOf(k) >= 0, ok = myTurn() && OH.awardOk(0, k), cost = G.awards.length < 3 ? OH.goalCost(0, 'award') : 0, why = f ? '' : G.awards.length >= 3 ? 'Three prizes are funded. No more this game.' : OH.cash(0) < cost ? 'Funding costs ' + cost + ' credits.' : !myTurn() ? 'On your turn.' : '';
  openWin(a.name, '<p style="font-size:1.12em"><b>' + a.text + '</b> when the game ends: 5 points' + (G.pl.length > 2 ? ', second place 2' : '') + '. It counts for everybody, whoever paid.</p><p>Now: ' + G.pl.map(function (P, i) { return chip(i, who(i)) + ' ' + OH.awardMetric(i, a.m); }).join('   ') + '</p>' + (f ? '<p><b>Funded.</b> It counts at the end.</p>' : '<p>The first prize costs 8, the second 14, the third 20.</p>') + (why ? '<p class="why">' + why + '</p>' : ''), f ? '' : '<span class="sp"></span><button class="btn go" data-fund="' + k + '"' + (ok ? '' : ' disabled') + '>Fund for ' + (G.awards.length < 3 ? cost : 20) + '</button>', { w: 560 });
}
// a word about something I touched: my own buttons stay where they are
function info(t) { if (myTurn()) { UI.note = t; myLine(); } else setLine(t, []); }
function stdTap(k) {
  if (k === 'sell') { if (P0().hand.length && myTurn()) sellWin(); return; }
  if (k === 'settle' && OH.G.out) { outWin(); return; }
  var ok = myTurn() && OH.stdOk(0, k), c = OH.stdCost(0, k), n = PRJ.filter(function (p) { return p[0] === k; })[0], why = ok ? '' : !myTurn() ? 'On your turn.' : OH.cash(0) < c ? 'You are ' + (c - OH.cash(0)) + ' credits short.' : k === 'asteroid' || k === 'aquifer' || k === 'air' ? 'That track is full.' : 'No free space for it.';
  if (ok && OH.stdPayer(0, k)) { stdPayWin(k); return; }
  if (ok) { closeWin(); act({ t: 'std', k: k }); return; } info(n[1] + ': ' + why);
  if (UI.win) { closeWin(); }
}
// a project that things on my company help to pay
function stdPayWin(k, step) {
  var x = OH.stdPayer(0, k), c = OH.stdCost(0, k), n = step === undefined ? OH.stdCubes(0, k) : UI.spay.n + step; if (n < 0 || n > x.have || n && (n - 1) * x.n >= c) n = UI.spay.n; UI.spay = { k: k, n: n }; var mc = Math.max(0, c - n * x.n), y = OH.card(x.id);
  openWin(PRJ.filter(function (p) { return p[0] === k; })[0][1], '<p><b>Pay ' + c + ' with</b></p><div class="pay"><button class="btn" data-stdon="-1" aria-label="Less">-</button><b>' + n + '</b><button class="btn" data-stdon="1" aria-label="More">+</button><span>' + A.kindIcon(y.res) + ' from ' + esc(y.name) + ', worth ' + x.n + ' each<br><small style="font-size:14px">you have ' + x.have + '</small></span></div><p>and <b>' + mc + ' ' + resName('mc', mc) + '</b>.</p>', '<span class="sp"></span><button class="btn go" data-stdgo="1"' + (mc > OH.cash(0) ? ' disabled' : '') + '>Buy it</button>', { w: 560, k: 'spay' });
}
function wellTap(r) {
  var P = P0(), n = { mc: 'Credits pay for everything. Each harvest: rating ' + P.tr + ' and production ' + P.prod.mc + '.', steel: 'Steel pays ' + OH.steelVal(0) + ' credits each for building cards.', ti: 'Titanium pays ' + OH.tiVal(0) + ' credits each for space cards.', plant: OH.greenCost(0) + ' plants make a greenery. You have ' + P.plant + '.', energy: 'Energy runs card actions. What is left turns into heat.', heat: '8 heat raise the temperature 1 step. You have ' + P.heat + (OH.heatLike(0) > P.heat ? ' and floaters worth ' + (OH.heatLike(0) - P.heat) : '') + '.' }[r];
  if (OH.G.phase === 'final' && r === 'plant') { act({ t: 'green' }); return; }
  if (r === 'plant' && canGreen()) { act({ t: 'green' }); return; } if (r === 'heat' && canHeat()) { act({ t: 'heat' }); return; }
  if (!UI.busy) info(n); else floatAt('.well.' + r, esc(n));
}
function rivalWin(p) { if (loneOn(p)) return loneWin(); var P = OH.G.pl[p], pl = OHAI.PLANS[P.plan]; openWin(esc(P.name), '<div class="hc" style="align-items:center">' + A.portrait(p) + '<div class="tx"><b>Plan: ' + (pl ? pl.name : '?') + '</b><br>Goes for ' + (pl ? pl.aim : '?') + '.</div></div><p>' + RL.map(function (r) { return A.cube(r) + ' <b>' + P[r] + '</b> (' + sgn(P.prod[r]) + ')'; }).join('  ') + '</p><p>Rating ' + P.tr + ', ' + P.hand.length + ' cards in hand.</p>' + cardRows(p), '', { w: 1100 }); }
function pointsWin() { openWin('How points are made', pointsTable(true) + '<p style="margin-top:10px">The game ends when the planet has ' + OH.TEMP_MAX + '°, ' + OH.OXY_MAX + ' % oxygen and ' + OH.OCEAN_MAX + ' oceans. Most points wins.</p>' + (L.wide ? '' : '<div>' + goalsSign() + '</div>'), '', { w: 720 }); }
// ---------- the end ----------
function theEnd() {
  var G = OH.G, f = G.final, win = G.winners.indexOf(0) >= 0; if (!UI.jr) LS.del('oh3_save'); UI.busy = false; UI.fg = 0; render(); sfx(win ? 'win' : 'bad'); setLine(G.solo ? (win ? 'The planet lives.' : 'Time is up.') : win ? 'You win.' : who(G.winner) + ' wins.', UI.jr ? [] : [['title', 'Title', '']]);
  var best = G.solo ? 0 : win ? Math.max.apply(null, [1].map(function () { return f.indexOf(f.slice(1).sort(function (a, b) { return b.total - a.total; })[0]); })) : G.winner, why = '';
  if (!G.solo) { var d = SRC.map(function (s) { return [f[0][s[0]] - f[best][s[0]], s[1]]; }).sort(function (a, b) { return win ? b[0] - a[0] : a[0] - b[0]; }); why = win ? d[0][1] + ' decided it: ' + d[0][0] + ' points more than ' + who(best) + '.' : d[0][1] + ' decided it: ' + who(best) + ' made ' + -d[0][0] + ' more there.' + (d[5][0] > 0 ? ' Your best: ' + d[5][1] + ', +' + d[5][0] + '.' : ''); }
  if (G.lone) why = G.late ? 'Generation ' + OH.bot.limit() + ' has come and the planet is not finished.' : f[0].total === f[1].total ? 'Equal on points: that is enough for the lone rival.' : why; else if (!G.solo && f[0].total === f[best].total) why = G.winners.length > 1 && win ? 'Equal on points and credits.' : 'Equal on points, so credits decide: you have ' + P0().mc + ', ' + who(best) + ' has ' + G.pl[best].mc + '.';
  openWin(G.solo ? (win ? (G.opts.goal63 ? 'Rating 63 reached: ' : 'Ochre lives: ') + f[0].total + ' points' : G.opts.goal63 ? 'The rating stayed under 63' : 'The planet was not ready') : win ? (G.winners.length > 1 ? 'A shared win' : 'You win') : who(G.winner) + ' wins', '<p style="font-size:1.12em"><b>' + (G.solo ? (win ? 'Done within ' + OH.gens() + ' generations.' : (G.opts.goal63 ? 63 - P0().tr + ' rating was' : OHAI.left(G) + ' steps were') + ' missing after ' + OH.gens() + ' generations.') : why) + '</b></p>' + pointsTable(true) + '<p style="margin-top:8px">' + G.gen + ' generations, ' + P0().played.length + ' cards played.</p>', UI.jr ? '<button class="btn" data-do="look">Look at the table</button><span class="sp"></span><button class="btn go" data-do="jgo">Back to the journey</button>' : '<button class="btn" data-do="look">Look at the table</button><button class="btn" data-do="same">Same deal again</button><span class="sp"></span><button class="btn go" data-do="new">New game</button>', { w: 760, k: 'end' });
}
// ---------- title, new game, menu ----------
function begin(o) {
  RUN++; if (hurry) hurry(); closeWin(); UI.last = o; UI.jr = null; OH.newGame(Object.assign({ seed: o.seed || Math.floor(Math.random() * 2e9) + 1, players: o.players || 2, draft: !!o.draft, basic: !!o.basic, goal63: !!o.goal63, rival: o.rival, beginner: true }, boxPick(o), o.x11 ? { x11: o.x11 } : {})); UI.last.seed = OH.G.seed; UI.lv = o.lv || 'normal'; UI.on = true; UI.fg = 0; UI.busy = false; UI.undo = []; UI.steps = []; UI.ring = {}; UI.setup = null; UI.buy = null; UI.seen = {}; UI.note = ''; UI.idea = null; document.body.className = document.body.className.replace(/\bt\b/g, ''); $('title').classList.remove('on'); layout(); next();
}
function title() {
  RUN++; if (hurry) hurry(); closeWin(); hideMove(); UI.on = false; document.body.classList.add('t'); var s = LS.get('oh3_save'), f = LS.get('oh3_first'), old = s && !(s.G && s.G.v === 3); if (old) { LS.del('oh3_save'); s = null; }   // a game with the old cards cannot go on
  if (!OH.G) OH.newGame({ seed: 5 }); $('map').innerHTML = ''; var G0 = OH.G; OH.newGame({ seed: 5 }); ['s4_4', 's4_5', 's5_5', 's5_6'].forEach(function (x) { OH.G.tiles[x] = { t: 'ocean', o: -1 }; }); [['s4_2', 'city'], ['s3_2', 'greenery'], ['s4_1', 'greenery'], ['s5_2', 'greenery'], ['s6_4', 'city'], ['s6_5', 'greenery'], ['s2_2', 'special'], ['s4_6', 'greenery'], ['s3_5', 'city']].forEach(function (x, i) { OH.G.tiles[x[0]] = { t: x[1], o: i % 2, card: 'p057' }; }); OH.G.temp = -10; OH.G.oxy = 5; OH.G.oceans = 4; $('map').innerHTML = mapSVG(); OH.G = G0;
  $('title').innerHTML = '<h1>Ochre Horizon</h1><div class="tp wood' + (s && s.G ? ' known' : '') + '">Give a dry red planet warmth, air and seas. Score more points than your rivals.' + (old ? '<br><b>Your saved game used the old cards, so it could not be kept.</b>' : '') + '</div>' + (s && s.G ? '<button class="btn go" data-do="continue">Continue<small>Generation ' + s.G.gen + '</small></button>' : '') + '<button class="btn' + (s && s.G || f ? '' : ' go') + '" data-do="first">First game<small>Learn while you play, in 4 stages</small></button><button class="btn' + (f && !(s && s.G) ? ' go' : '') + '" data-do="quick">Play<small>' + (boxNames(NG) ? 'With ' + boxNames(NG) : 'The full game, 1 to 5 players') + '</small></button><button class="btn" data-do="journey">Journey<small>' + OHJ.line() + '</small></button><button class="btn" data-do="menu">Rules and settings</button>'; $('title').classList.add('on'); layout();
}
function cont() { var s = LS.get('oh3_save'); if (!s || !s.G || s.G.v !== 3) return title(); if (s.jr && OHJ.again(s)) return; UI.jr = null; resume(s); }
function resume(s) { RUN++; closeWin(); OH.G = s.G; OH.G.ev = []; UI.lv = s.lv; UI.fg = s.fg || 0; UI.seen = s.seen || {}; UI.on = true; UI.busy = false; UI.undo = []; UI.steps = []; UI.ring = {}; UI.setup = null; document.body.classList.remove('t'); $('title').classList.remove('on'); layout(); next(); }
var NG = LS.get('oh3_ng') || { players: 2, lv: 'normal', draft: false };
function newWin() {
  var seg = function (k, l) { return '<div class="seg" role="group">' + l.map(function (x) { return '<button class="btn' + ((NG[k] || false) === x[0] ? ' on' : '') + '" data-ng="' + k + ',' + x[0] + '">' + x[1] + '</button>'; }).join('') + '</div>'; };
  openWin('A full game', '<h3>Players</h3><p>' + (NG.players === 1 ? NG.x11 ? 'Alone against the lone rival.' : 'Alone against ' + (NG.x4 && NG.x4 !== 'cards' ? 12 : 14) + ' generations.' : 'You and ' + (NG.players - 1) + ' rival' + (NG.players > 2 ? 's' : '') + '. Each follows a plan you can read.') + '</p>' + seg('players', [[1, 'Alone'], [2, '2'], [3, '3'], [4, '4'], [5, '5']]) + (NG.players === 1 ? loneChoice(seg) : '') + (NG.players > 1 ? '<h3 style="margin-top:16px">Rivals</h3>' + seg('lv', [['easy', 'Easy'], ['normal', 'Normal'], ['hard', 'Hard']]) + '<h3 style="margin-top:16px">New cards each generation</h3><p>' + (NG.draft ? 'Take one of four, pass the rest on. More to think about, and you see what others may get.' : 'Four cards of your own, buy what you like. Quicker.') + '</p>' + seg('draft', [[false, 'Deal four'], [true, 'Draft']]) : '') + '<h3 style="margin-top:16px">Cards</h3><p>' + (NG.basic ? '137 cards and 10 companies. Everybody starts with 1 production of each kind.' : 'All 208 cards and 12 companies. Nobody starts with production.') + '</p>' + seg('basic', [[false, 'All cards'], [true, 'Simple start']]) + boxRows(), '<span class="sp"></span><button class="btn go" data-do="start">Start</button>', { w: 640 });
}
function menu() { openWin('Menu', '<div class="seg" style="flex-direction:column;align-items:stretch">' + (UI.on ? '<button class="btn go" data-do="close">Continue</button>' : '') + '<button class="btn" data-do="rules">Rules and symbols</button><button class="btn" data-do="allcards">All cards</button><button class="btn" data-do="settings">Settings</button><button class="btn" data-do="new">New game</button>' + (UI.on ? '<button class="btn" data-do="title">Leave to the title</button>' : '') + '</div>', '', { w: 520, k: 'menu' }); }
function settings() { var s = function (k, l) { return '<div class="seg">' + l.map(function (x) { return '<button class="btn' + (UI[k] === x[0] ? ' on' : '') + '" data-set="' + k + ',' + x[0] + '">' + x[1] + '</button>'; }).join('') + '</div>'; }; openWin('Settings', '<h3>Rivals move</h3><p>A tap on the planet hurries a move.</p>' + s('speed', [['calm', 'Calm'], ['fast', 'Fast'], ['wait', 'Wait for my tap']]) + '<h3 style="margin-top:16px">Sound</h3>' + s('sound', [[true, 'On'], [false, 'Off']]), '', { w: 560 }); }
function allCards(k) { k = k || 'auto'; var X = OH.EXT[k], l = X ? X.openers.concat(X.corps, X.cards) : k === 'corp' ? OH_DATA.corps : OH_DATA.cards.filter(function (c) { return c.type === k; }); openWin('All cards', '<div class="seg" style="margin-bottom:12px">' + [['auto', 'Projects 112'], ['active', 'Lasting 59'], ['event', 'Events 37'], ['corp', 'Companies 13']].concat(BOX.filter(function (b) { return OH.EXT[b.k]; }).map(function (b) { var e = OH.EXT[b.k]; return [b.k, b.name + ' ' + (e.cards.length + e.corps.length + e.openers.length)]; })).map(function (x) { return '<button class="btn' + (x[0] === k ? ' on' : '') + '" data-all="' + x[0] + '">' + x[1] + '</button>'; }).join('') + '</div><div class="deal" style="--dw:' + (L.wide ? 190 : dw(2)) + 'px">' + l.map(function (c) { return '<div class="dc">' + A.face(c, { flat: 1 }) + '<span class="say">' + say(c) + '</span></div>'; }).join('') + '</div>', '', { w: 1500 }); }
// ---------- taps ----------
var DO = {
  close: function () { closeWin(); if (UI.on && !UI.busy && OH.sideToAct() === 0) mine(); }, menu: menu, rules: function () { GXR.open(); }, settings: settings, allcards: function () { allCards(); }, title: title, journey: function () { OHJ.open(); }, jgo: function () { OHJ.finish(); }, 'continue': cont, quick: newWin, 'new': function () { newWin(); }, first: function () { fgStart(); }, aim: function () { UI.seen.aim = 1; render(); setupWin(); },
  start: function () { LS.set('oh3_ng', NG); if (NG.x10 === 'pick' && UI.win !== 'tiles') { tilesWin(); return; } var go = Object.assign({}, NG); if (go.players !== 1) delete go.x11; if (go.players !== 1 || go.x11) go.goal63 = false; delete go.seed; begin(go); }, same: function () { if (UI.last && UI.last.first) fgStart(); else begin(UI.last || {}); }, result: function () { theEnd(); }, look: function () { closeWin(); setLine('The game is over.', [['result', 'Points', UI.jr ? 'go' : '']].concat(UI.jr ? [] : [['new', 'New game', 'go']])); }, peek: peek, back: function () { mine(); }, ok: function () { mine(); render(); },
  firstact: function () { act({ t: 'first' }); }, undo: undo, hint: hint, again: again, hurry: function () { if (hurry) hurry(); }, skip: function () { UI.skip = true; if (hurry) hurry(); }, end: function () { act({ t: 'end' }); }, done: function () { act({ t: 'done' }); }, green: function () { act({ t: 'green' }); },
  pass: function () { var n = OH.validMoves().filter(function (m) { return m.t === 'play' || m.t === 'mile' || m.t === 'act' && !OH.card(m.id).action[m.i].do.every(function (o) { return o.per === 'citiesAll' && !OH.cities(0, true); }); }).length; if (n && !UI.sure) { UI.sure = true; setLine('Pass? You are out until the harvest.', [['ok', 'Not yet', ''], ['pass', 'Pass', 'go']], 'You could still do ' + n + ' thing' + (n > 1 ? 's' : '') + '.'); return; } UI.sure = false; act({ t: 'pass' }); },
  dry: function () { if (UI.sel) act({ t: 'dry', s: UI.sel }); }, touch: function () { if (UI.sel) act({ t: OH.G.pending.h, s: UI.sel }); }, place: function () { if (UI.sel) act({ t: 'place', s: UI.sel }); }, corps: function () { if (UI.setup.back) UI.setup.back = null; else if (UI.setup.opok) UI.setup.opok = 0; else UI.setup.step = 1; setupWin(); }, opok: function () { UI.setup.opok = 1; setupWin(); }, found: function () { var S = UI.setup, m = { t: 'setup', corp: S.corp, buy: Object.keys(S.buy).filter(function (k) { return S.buy[k]; }) }; if (P0().offer.openers) m.openers = Object.keys(S.op).filter(function (k) { return S.op[k]; }); if (UI.setup.back) m.back = UI.setup.back; closeWin(); act(m); }, buy: function () { var ids = P0().research.filter(function (id) { return UI.buy.sel[id]; }); closeWin(); act({ t: 'buy', ids: ids }); },
  sell: function () { var ids = Object.keys(UI.pick).filter(function (k) { return UI.pick[k]; }); closeWin(); act({ t: 'sell', ids: ids }); }, stage: function () { closeWin(); fgNext(); }, know: function () { closeWin(); fgSkip(); }
};
function tap(e) {
  var t = e.target, q = function (s) { return t.closest(s); }, el, d;
  if (el = q('[data-do]')) { if (el.disabled) return; sfx('tap'); if (el.dataset.do !== 'pass') UI.sure = false; DO[el.dataset.do](); return; } UI.sure = false;
  if (t.id === 'shade') { if (!UI.stay) DO.close(); return; }
  if (el = q('#win button, #win [data-card]')) {
    d = el.dataset; if (el.disabled) return; sfx('tap');
    if (outTap(d) || councilTap(d)) return;
    if (d.play) { var h = UI.hold; closeWin(); act({ t: 'play', id: d.play, pay: h.pay }); } else if (d.sell1) { closeWin(); act({ t: 'sell', ids: [d.sell1] }); } else if (d.pay) { var a = d.pay.split(','); payStep(a[0], +a[1]); } else if (d.act) { var b = d.act.split(','); closeWin(); if (OH.card(b[0]).action[+b[1]].cost.some(function (o) { return o.pay && P0()[o.pay] > 0; })) actPayWin(b[0], +b[1]); else act({ t: 'act', id: b[0], i: +b[1] }); }
    else if (d.apay) actPayWin(UI.apay.id, UI.apay.i, +d.apay); else if (d.apaygo) { closeWin(); act({ t: 'act', id: UI.apay.id, i: UI.apay.i, pay: UI.apay.pay }); }
    else if (d.choose) { closeWin(); act({ t: 'choose', i: +d.choose }); } else if (d.amt) { UI.ask.n = Math.max(UI.ask.d.min === undefined ? 1 : UI.ask.d.min, Math.min(UI.ask.d.max || UI.ask.d.n, UI.ask.n + +d.amt)); mine(); } else if (d.amtgo) { closeWin(); act({ t: 'amount', n: UI.ask.n }); }
    else if (d.pickc) { UI.ask.on[d.pickc] = !UI.ask.on[d.pickc]; mine(); } else if (d.keepgo) { var kd = UI.ask.d; closeWin(); act({ t: 'keep', ids: d.keepgo === '0' ? [] : kd.pay ? kd.cards.slice(0, 1) : kd.cards.filter(function (x) { return UI.ask.on[x]; }) }); }
    else if (d.drop !== undefined) { closeWin(); act({ t: 'hand', id: d.drop || null }); } else if (d.copy !== undefined) { closeWin(); act({ t: 'copy', id: d.copy || null }); } else if (d.pk !== undefined) { var ph = OH.G.pending.h; closeWin(); act({ t: ph, id: ph === 'sue' ? +d.pk : d.pk || null }); } else if (d.from) { var fr = d.from.split(','); var rn = UI.ask.n; closeWin(); act({ t: 'rescard', p: +fr[0], id: fr[1], n: +fr[0] < 0 ? undefined : rn }); }
    else if (d.board) { closeWin(); act({ t: 'board', play: d.board === '1' }); } else if (d.sellhand) { var sh = P0().hand.filter(function (x) { return UI.ask.on[x]; }); closeWin(); act({ t: 'sellhand', ids: sh }); } else if (d.keepany) { var ka = UI.ask.d.cards.filter(function (x) { return UI.ask.on[x]; }); closeWin(); act({ t: 'keep', ids: ka }); }
    else if (d.stdon) stdPayWin(UI.spay.k, +d.stdon); else if (d.stdgo) { var sp = UI.spay; closeWin(); act({ t: 'std', k: sp.k, on: sp.n }); }
    else if (d.gov) { closeWin(); act({ t: 'gov', k: d.gov }); } else if (d.again) { var ag = d.again.split(','); closeWin(); act({ t: 'again', id: ag[0], i: +ag[1] }); }
    else if (d.oback) { UI.setup.back = d.oback; setupWin(); }
    else if (d.pickop) { var so = UI.setup.op; if (so[d.pickop]) so[d.pickop] = false; else if (Object.keys(so).filter(function (k) { return so[k]; }).length < 2) so[d.pickop] = true; setupWin(); } else if (d.opener) { closeWin(); act({ t: 'opener', id: d.opener }); } else if (d.freep) { closeWin(); act({ t: 'prize', k: d.freep }); } else if (d.nowplay) hold(d.nowplay); else if (d.playno) { closeWin(); act({ t: 'playno' }); }
    else if (d.corp) { UI.setup.corp = d.corp; UI.setup.step = 2; setupWin(); } else if (d.keep) { if (OH.G.phase === 'setup') { if (OH.CORPS[UI.setup.corp].beginner) return; UI.setup.buy[d.keep] = !UI.setup.buy[d.keep]; setupWin(); } else { UI.buy.sel[d.keep] = !UI.buy.sel[d.keep]; buyWin(); } }
    else if (d.draft) act({ t: 'draft', id: d.draft }); else if (d.target) { var td = OH.G.pending.d, tn = +d.target < 0 || td.op === 'rprod' ? undefined : askN(td); closeWin(); act({ t: 'target', p: +d.target, n: tn }); } else if (d.claim) { closeWin(); act({ t: 'mile', k: d.claim }); } else if (d.fund) { closeWin(); act({ t: 'award', k: d.fund }); }
    else if (d.pick) { UI.pick[d.pick] = !UI.pick[d.pick]; el.classList.toggle('on'); var n = Object.keys(UI.pick).filter(function (k) { return UI.pick[k]; }).length; $('okb').disabled = !n; $('cnt').textContent = n ? n + ' for ' + n + ' credit' + (n > 1 ? 's' : '') : 'Choose cards to sell.'; }
    else if (d.mine) { if (UI.win === 'pick') { closeWin(); act({ t: 'pickres', id: d.mine }); } else if (UI.win === 'qspend') { closeWin(); act({ t: 'spend', id: d.mine }); } else look(d.mine, +d.own); } else if (d.ng) { var c = d.ng.split(','); if (c[0] === 'aim') { NG.x11 = c[1] === 'lone' ? NG.x11 || 'easy' : false; NG.goal63 = c[1] === 'tr'; } else NG[c[0]] = c[0] === 'players' ? +c[1] : ngVal(c[1]); if (c[0] === 'x7' && NG.x7) NG.x4 = true; if (c[0] === 'x4' && NG.x4 !== true) NG.x7 = false; if (NG[c[0]] && /^x[289]$/.test(c[0])) ['x2', 'x8', 'x9'].forEach(function (k) { if (k !== c[0]) NG[k] = false; }); /* the second helping needs the first */ var nb = document.querySelector('#win .bd'), ny = nb.scrollTop; newWin(); document.querySelector('#win .bd').scrollTop = ny; } else if (d.set) { var s = d.set.split(','); UI[s[0]] = s[1] === 'true' ? true : s[1] === 'false' ? false : s[1]; opts(); settings(); } else if (d.gt) tileTap(d.gt); else if (d.all) allCards(d.all); else if (d.mile) goalWin(d.mile); else if (d.award) prizeWin(d.award); else if (d.std) stdTap(d.std);
    return;
  }
  if (UI.win || !UI.on) return;
  if (el = q('#bmenu')) { sfx('tap'); return menu(); } if (q('[data-w="points"]')) return pointsWin(); if (q('[data-w="sister"]')) return sisterWin(); if (q('[data-w="council"]')) return councilWin(); if (q('[data-w="out"]')) return outWin(); if (el = q('[data-riv]')) return rivalWin(+el.dataset.riv); if (el = q('[data-mile]')) return goalWin(el.dataset.mile); if (el = q('[data-award]')) return prizeWin(el.dataset.award); if (el = q('[data-std]')) return stdTap(el.dataset.std);
  if (q('#sg')) return OH.G.solo ? pointsWin() : openWin('Goals and prizes', goalsSign(), '', { w: 560 }); if (q('#sp')) return openWin('Projects, always for sale', projSign().replace(/^<h3>.*?<\/h3>/, ''), '', { w: 560 });
  if (el = q('.well')) return wellTap(el.dataset.res); if (q('#me')) return openWin('My cards', cardRows(0), '', { w: 1000 }); if (el = q('[data-mine]')) return look(el.dataset.mine, +el.dataset.own);
  if (el = q('#hand [data-card]')) { sfx('tap'); return hold(el.dataset.card); }
  if (el = q('.hex')) {
    var id = el.dataset.s, pd = OH.G.pending;
    if (pd && pd.p === 0 && (pd.h === 'dry' || TOUCH[pd.h])) { if (pd.d.spaces.indexOf(id) >= 0) { UI.sel = id; sfx('tap'); render(); mine(); } return; }
    if (pd && pd.p === 0 && pd.h === 'place') { if (pd.d.spaces.indexOf(id) < 0) { setLine(whyNotSpace(id, pd.d.t), []); return; } if (UI.sel === id) { act({ t: 'place', s: id }); return; } UI.sel = id; sfx('tap'); render(); mine(); return; }
    if (!UI.busy) { var S = OH.MAP.spaces[id], T = OH.G.tiles[id]; info((S.name ? S.name + ': ' : '') + (OH.G.tree === id ? 'the apple tree. A tile beside it brings 2 plants' : T ? (T.t === 'ocean' ? 'an ocean' : (T.o === 0 ? 'your ' : T.o > 0 ? who(T.o) + '’s ' : 'a neutral ') + (T.t === 'special' ? OH.card(T.card || 'p050').name : T.t)) : (S.ocean ? 'only an ocean can lie here. ' : S.reserved ? 'kept for one city card. ' : S.volcanic ? 'a volcano. ' : '') + 'Bonus: ' + (spaceSay(id)))); return; }
  }
  if (hurry && UI.speed !== 'wait') hurry();
}
function whyNotSpace(id, t) { var S = OH.MAP.spaces[id], G = OH.G; return G.tiles[id] ? 'There is a tile already.' : t === 'ocean' ? 'Oceans go on the blue spaces.' : S.ocean ? 'Blue spaces are for oceans.' : S.reserved ? 'This site is kept for one city card.' : t === 'city' ? 'A city may not touch another city.' : t === 'greenery' ? 'Greenery goes next to a tile of yours.' : 'Not here: this tile needs a lit space.'; }
// drag a card out of the hand onto the table: it is played
(function () {
  var d = null; addEventListener('pointerdown', function (e) { var c = e.target.closest && e.target.closest('#hand [data-card]'); d = c && !UI.win ? { id: c.dataset.card, x: e.clientX, y: e.clientY, el: c } : null; });
  addEventListener('pointermove', function (e) { if (!d) return; if (!d.g) { if (d.y - e.clientY < 26 || Math.abs(e.clientX - d.x) > (d.y - e.clientY) * 1.5) return; d.g = document.createElement('div'); d.g.className = 'ghost'; d.g.innerHTML = A.face(C[d.id], { cost: OH.cardCost(0, d.id) }); document.body.appendChild(d.g); d.el.style.opacity = .25; } var w = d.g.offsetWidth; d.g.style.left = e.clientX - w / 2 + 'px'; d.g.style.top = e.clientY - d.g.offsetHeight * .7 + 'px'; });
  var up = function (e) { if (!d) return; var x = d; d = null; if (!x.g) return; x.g.remove(); x.el.style.opacity = ''; UI.eat = Date.now(); if (e.type === 'pointercancel') return; var top = $('mat').getBoundingClientRect().top; if (e.clientY < top) { if (myTurn() && OH.playable(0, x.id)) act({ t: 'play', id: x.id }); else hold(x.id); } };
  addEventListener('pointerup', up); addEventListener('pointercancel', up);
})();
addEventListener('click', function (e) { if (UI.eat && Date.now() - UI.eat < 350) return; tap(e); });
addEventListener('keydown', function (e) { if (e.key === 'Escape' && UI.win && !UI.stay) DO.close(); if ((e.key === 'Enter' || e.key === ' ') && e.target.classList && e.target.classList.contains('hex')) { e.preventDefault(); tap(e); } });
(function () { var o = LS.get('oh3_opts') || {}; if (o.speed) UI.speed = o.speed; if (o.sound === false) UI.sound = false; document.body.insertAdjacentHTML('afterbegin', OHPIC.DEFS); })();
