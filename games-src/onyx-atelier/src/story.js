// Onyx Atelier journey "The Locked Box" (shell/gx-campaign.js + gx-journey.js): campaign.json stops -> real duels on the normal engine. (FLAG: none)
// A stop may have a rule of its own (setup.rule), it binds both sides (E.chapterSetup). How well the rival plays: opponent.skill [Easy, Medium, Hard] (ai.js).
// The land is place.js, the people people.js, the words journey-story.json, the stage backdrops.js. How-to and win rates: JOURNEY.md.
var OCHAIN;   // the stones of the master's chain: [{gem, done}] (place.js draws it on the map)
var OST = (function () {
  var D = window.CAMPAIGN, W = window.JSTORY, E = OE, KEY = 'gns-campaign-onyx-atelier';
  if (!window.GXC || !window.GXJ || !D) return null;
  function U() { return UI.U; }
  function camp() { return U().camp; }
  // the journey grew from 12 to 20 stops: whoever stood further along keeps the place, the new stops before it count as done
  (function () { try { var p = JSON.parse(localStorage.getItem(KEY)), far = -1; if (!p || !p.ch) return; D.chapters.forEach(function (c, i) { if (p.ch[c.id] && p.ch[c.id].beaten) far = i; }); D.chapters.slice(0, far + 1).forEach(function (c) { var r = p.ch[c.id]; if (!r || !r.beaten) p.ch[c.id] = { beaten: true, stars: 1, best: null, tries: 0, losses: 0, easy: false }; }); localStorage.setItem(KEY, JSON.stringify(p)); } catch (e) { } })();
  function beaten(id) { var p = GXC.progress().ch[id]; return !!(p && p.beaten); }
  function won(id) { var p = GXC.progress().ch[id]; return !!(p && p.beaten && !p.passed); }   // passed: gone on after two losses, no stone for that
  OCHAIN = function () { return D.chapters.map(function (c) { return { gem: W.stops[c.id].gem, done: won(c.id) }; }); };
  // count my turns, keeps and Favours on the live game only (the AI's look-ahead uses clones)
  var pm = E.performMove;
  E.performMove = function (G, m, trusted) {
    var c = camp();
    if (c && G === U().G && G.turn === 0 && !G.pend) {
      if (m.t === 'take' || m.t === 'reserve' || m.t === 'buy') c.mine++;
      if (m.t === 'reserve') c.kept++;
      if (m.t === 'fav') c.favUsed++;
    }
    return pm(G, m, trusted);
  };
  function metrics(G) {
    var P = G.pl[0], c = camp() || U().lastCamp || { mine: 0, kept: 0, favUsed: 0 }, b = E.bonuses(P), mb = 0;
    E.COLS.forEach(function (k) { mb = Math.max(mb, b[k]); });
    return { won: isWon(G), turns: c.mine, kept: c.kept, favUsed: c.favUsed, crowns: E.crowns(P), points: E.points(P), jewels: P.cards.length, patrons: P.roy.length, favours: P.fav, bonus: mb,
      colourWin: isWon(G) && G.over.how === 'colour' ? 1 : 0, powers: P.cards.filter(function (id) { return E.card(id).ab; }).length };
  }
  function isWon(G) { return !!(G.over && G.over.winner === 0); }
  // ---------- start a stop: a normal new game, then the stop's rule for both sides and the rival's plan
  function start(def) {
    var s = def.setup || {}, prev = UI.LS('oa_level');
    UI.newGame('normal', (Math.random() * 1e9) | 0, 0);
    UI.LS('oa_level', prev);   // a stop never changes the quick-game strength
    var G = U().G, first = s.first == null ? (Math.random() < .5 ? 0 : 1) : s.first;
    if (first) { G = U().G = E.newGame(G.seed, 1); }
    U().level = def.skill == null ? def.opponent.skill[1] : def.skill;
    U().camp = { def: def, mine: 0, kept: 0, favUsed: 0 }; U().lastCamp = null; strip(true);
    E.chapterSetup(G, s, def.twist, def.opponent.ai);
    E.checkInvariants(G);
    UI.render();
    if (G.turn === 1) UI.aiTurn();
    return G;
  }
  // ---------- the floating objective card (never takes taps)
  function strip(on) { document.documentElement.classList.toggle('camp', on); setTimeout(function () { if (U().G) UI.layout(); }, 60); }
  function render() {
    var c = camp(), el = document.getElementById('obj');
    var root = document.documentElement, want = !!(c && U().G);
    if (root.classList.contains('camp') !== want) { strip(want); if (U().G) UI.layout(); }
    if (!want) { if (el) el.remove(); return; }
    if (!el) { el = document.createElement('div'); el.id = 'obj'; el.setAttribute('aria-live', 'polite'); var say = document.getElementById('say'); say.insertBefore(el, say.firstChild); }
    var def = c.def, m = metrics(U().G), n = D.chapters.findIndex(function (x) { return x.id === def.id; }) + 1, prog = 'Turn ' + (m.turns + 1);
    el.innerHTML = '';
    var h = document.createElement('b'); h.innerHTML = '<i>Stop ' + n + ': </i>'; h.appendChild(document.createTextNode(def.goal.short)); el.appendChild(h);
    var p = document.createElement('span'); p.textContent = prog; el.appendChild(p);
    UI.layout();   // places the card under the title
  }
  // ---------- the story: acted on the shared stage (gx-story.js)
  function figure(w) { var d = OFIG.WHO[w]; return d && { box: [120, 184], moods: ['oh', 'sad', 'cross', 'flat', 'sly', 'laugh'], svg: function (m) { return OFIG.body(w, m); }, arms: { box: [40, 60], pivot: [20, 8], hand: [20, 50], at: [[60 - d.s + 5, 95], [60 + d.s - 5, 95]], svg: OFIG.arm(w) } }; }
  GXStory.init({
    story: W, figures: figure, cast: function (s) { return s.foe === 'pip' ? 'you@26 pip@74' : 'you@18 pip@42 ' + s.foe + '@78'; }, colours: function (w) { return w === 'odile' ? '#4a4a5c' : OFIG.WHO[w].c; },
    things: function (n) { var p = n.split(':'); return OFIG.THING[p[0]] && { svg: OFIG.THING[p[0]](p[1]) }; },
    backdrops: function (n) { var w = Math.max(280, Math.round(400 * innerWidth / (innerHeight * .72))); return { box: [w, 400], svg: OBACK.back(n, w) }; }
  });
  var told = GXStory.hooks({ how: function () { return HOW; } }), HOW = '';
  function quiet() { return !!(window.GXS && GXS.on); }
  function after(d, r) { return quiet() ? null : told.afterStop(d, r).then(function () { var n = r.won && W.stops[d.id].post, m = n && W.scenes[n].post; return m && new Promise(function (ok) { GXStory.play(m, '', ok); }); }); }
  function over(G) {
    var c = camp(), t = E.lim(G).win, P = G.pl[1], his = Math.max(E.points(P) / t.pts, E.crowns(P) / t.crowns, E.bestColour(P).v / t.colour);
    U().lastCamp = c; U().camp = null; render();   // lastCamp: the turn/keep counters still count for the seals
    if (!GXC.active()) return UI.showTitle();
    HOW = his >= .8 ? 'close' : his < .45 ? 'big' : '';
    return GXC.finish(G, { turns: c ? c.mine : 0 }).then(cardback);
  }
  // ---------- card backs: won at the bosses, chosen beside the chain
  function backs() { return GXC.unlocked().filter(function (u) { return u.type === 'cardback'; }); }
  function cardback() {
    var l = backs(), want = UI.LS('oa_back'), u = l.filter(function (x) { return x.id === want; })[0] || (want === 'plain' ? null : l[l.length - 1]);
    document.documentElement.style.setProperty('--cbk', u ? D.cardbacks[u.id] : ''); return u ? u.id : 'plain';
  }
  function chainSheet() {
    var K = OCHAIN(), n = K.filter(function (k) { return k.done; }).length, on = cardback(), s = '', p = [], i, a;
    for (i = 0; i < K.length; i++) { a = Math.PI * (1.06 - 1.12 * i / (K.length - 1)); p.push([280 + Math.cos(a) * 236, 34 + Math.sin(a) * 178]); }
    s = '<path d="M' + p.map(function (q) { return q[0].toFixed(0) + ' ' + q[1].toFixed(0); }).join('L') + '" fill="none" stroke="#a5741a" stroke-width="7"/>' + p.map(function (q, k) { var g = K[k]; return '<circle cx="' + q[0].toFixed(1) + '" cy="' + q[1].toFixed(1) + '" r="20" fill="#7a5208"/><circle cx="' + q[0].toFixed(1) + '" cy="' + q[1].toFixed(1) + '" r="17" fill="' + (g.done ? '#f8dc82' : '#efe2c4') + '"/>' + (g.done ? '<svg x="' + (q[0] - 14).toFixed(1) + '" y="' + (q[1] - 14).toFixed(1) + '" width="28" height="28" viewBox="0 0 40 40"><use href="#gm-' + g.gem + '"/></svg>' : '<circle cx="' + q[0].toFixed(1) + '" cy="' + q[1].toFixed(1) + '" r="10" fill="#cdb98c"/>'); }).join('');
    var l = [{ id: 'plain', text: 'Plain' }].concat(backs());
    GXJ.sheet('My chain', '<h3>My chain</h3><svg class="oa-chain" viewBox="0 -24 560 262" role="img" aria-label="' + n + ' of 20 stones">' + s + '<text x="280" y="96" text-anchor="middle" class="oa-cn">' + n + '</text><text x="280" y="126" text-anchor="middle" class="oa-ct">of ' + K.length + ' stones</text></svg><p class="gxj-line">' + (n === K.length ? 'Every stone is set. This is a master\'s chain.' : 'Whoever loses to you pays with a stone.') + '</p>' +
      (l.length > 1 ? '<p class="gxj-k">Card backs</p><div class="oa-backs">' + l.map(function (u) { return '<button type="button" data-back="' + u.id + '" aria-pressed="' + (u.id === on) + '"><i style="background:' + (D.cardbacks[u.id] || '#3a2410') + '"></i>' + u.text.replace(' card backs', '') + '</button>'; }).join('') + '</div>' : ''), [], GXJ.shut);
    [].forEach.call(document.querySelectorAll('[data-back]'), function (b) { b.onclick = function () { UI.LS('oa_back', b.dataset.back); cardback(); [].forEach.call(document.querySelectorAll('[data-back]'), function (x) { x.setAttribute('aria-pressed', x === b); }); }; });
  }
  function headBtn(t, f) { var b = document.createElement('button'); b.type = 'button'; b.textContent = t; b.addEventListener('click', f); return b; }
  function line() { var i = D.chapters.findIndex(function (c) { return !beaten(c.id); }); return i < 0 ? 'All 20 stops done' : i ? 'Stop ' + (i + 1) + ' of 20' : '20 stops, one locked box'; }
  // how well he plays: the stop's skill at this level; after two losses an easier try is offered
  function levelSetup(d, l) { var s = d.opponent.skill[['easy', 'medium', 'hard'].indexOf(l)]; d.skill = d.easy ? Math.max(0, +(s - .3).toFixed(2)) : s; d.opponent.aiLevel = d.skill < .3 ? 'easy' : d.skill < .65 ? 'normal' : 'hard'; }
  GXC.init({
    game: 'onyx-atelier', data: D, startChapter: start, isWon: isWon, metrics: metrics, onExit: function () { UI.showTitle(); },
    scores: function (G) { return [E.points(G.pl[0]), E.points(G.pl[1])]; },
    seats: function () { var c = camp() || U().lastCamp; return [{ name: 'You', me: true }, { name: c ? c.def.opponent.name : 'Rival', ai: 'story' }]; },
    journey: {
      wide: OPLACE.wide, tall: OPLACE.tall, markName: 'seal', done: 'The throne stands straight.',
      figure: function (c) { return OFIG.WHO[c] ? OFIG.pic(c) : null; }, me: function () { return OFIG.pic('you'); },
      mark: function (on) { return '<path d="M12 1l3 2 3.600-.3.900 3.500 2.900 2.200-1.300 3.400.8 3.500-3.400 1.200L16.500 19 12 17.800 7.500 19l-2-2.500-3.400-1.200.8-3.500L1.600 8.400l2.900-2.200.9-3.500L9 3z" fill="' + (on ? '#b3263b' : '#dccbab') + '" stroke="' + (on ? '#5c0d1a' : '#a38c62') + '" stroke-width="1.200"/><path d="M8.500 7h7L12 13.500z" fill="' + (on ? '#f3a5af' : '#bfa97e') + '"/>'; },
      levelSetup: levelSetup, showReward: function (u) { return u.type === 'cardback'; }, buttons: function () { return [headBtn('My chain', chainSheet)]; },
      beforeStop: function (d) { return quiet() ? null : told.beforeStop(d); }, afterStop: after
    }
  });
  cardback();
  // ---------- scenarios: the map and stops
  if (window.GXS && GXS.add) {
    var on = function () { return typeof OA_TEST !== 'undefined'; }, wait = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); };
    var beat = function (n) { var ch = {}; D.chapters.slice(0, n).forEach(function (c, i) { ch[c.id] = { beaten: true, stars: 1 + i % 3, best: null, tries: 1, losses: 0, easy: false }; }); try { localStorage.setItem(KEY, JSON.stringify({ v: 1, ch: ch, unlocked: [], last: null })); } catch (e) { } GXC.load(); };
    [0, 9, 20].forEach(function (n) { GXS.add({ id: 'oa-journey-' + n, name: 'Journey map: ' + n + ' stops done', ask: 'Does it look like a place, with my piece on the road?', when: on, group: 'Journey', setup: function () { window.AIDELAY = 0; beat(n); GXC.open(); return wait(300); },
      checks: [{ kind: 'fn', name: 'map fills the screen under the head', fn: function () { var n = 0, k = 0; for (var y = 1; y < 10; y++) for (var x = 1; x < 10; x++) { var e = document.elementFromPoint(innerWidth * x / 10, innerHeight * y / 10); k++; if (e && e.closest('.gxj-svg')) n++; } return n / k > .5 || 'map on only ' + Math.round(n / k * 100) + '% of the screen'; } },
        { kind: 'fn', name: 'my piece stands on the map in view', fn: function () { var e = document.querySelector('.gxj-svg .gxj-me'); if (!e) return 'no piece'; var r = e.getBoundingClientRect(), t = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); return r.width > 10 && !!(t && t.closest('.gxj-svg')) || 'piece covered or off screen'; } }, { kind: 'visible', sel: '.gxj-call', name: 'plate of the next stop' }] }); });
    [1, 4, 9, 17, 20].forEach(function (n) { GXS.add({ id: 'oa-stop-' + n, name: 'Journey: stop ' + n + ' starts', ask: 'Is the rule of the stop readable without blocking the board?', when: on, group: 'Journey',
      setup: function () { window.AIDELAY = 0; beat(n - 1); start(GXJ.prepare(D.chapters[n - 1])); return wait(300); },
      checks: [{ kind: 'visible', sel: '#obj', name: 'goal card' }, { kind: 'fn', name: 'goal card ignores taps', fn: function () { return getComputedStyle(document.getElementById('obj')).pointerEvents === 'none' || 'goal card takes taps'; } }] }); });
  }
  return { start: start, render: render, over: over, metrics: metrics, isWon: isWon, line: line, open: function () { GXC.open(); } };
})();
