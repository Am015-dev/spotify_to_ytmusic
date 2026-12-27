// The first game in four visible stages, one fight each for the first three: the line in the top bar, a card before and after each, "I know this".
// The state is G.stg, saved with the climb, so Continue comes back at the same stage (and the same card).
(function () {
  var N = ['', 'Strike', 'New cards', 'Rooms', 'Boss'];
  var NEW = ['', 'New: embers, attacks and Block. Goal: win your first fight. Beat the boss at the top to win.',
    'New: the die and cards you win. Goal: win one more fight.',
    'New: potions, rest and the pedlar. Goal: win one more fight, stay healthy.',
    'New: elites and the boss. Goal: climb to the top and beat it.'];
  function g() { return EC.E.G(); }
  function on() { var G = g(); return !!(G && G.coach && UI.mode === 'game' && !UI.camp); }
  function put(G) { if (!window.EC_NOSAVE) EC.E.save(); }
  function btn(box, id, text, cls, fn) { var b = document.createElement('button'); b.type = 'button'; b.id = id; b.className = 'btn ' + cls; b.textContent = text; b.addEventListener('click', fn); box.appendChild(b); }
  function card(kind, title, text, btns) {
    var w = document.createElement('div'), c = document.createElement('div'), h = document.createElement('h2'), p = document.createElement('p'), a = document.createElement('div');
    w.className = 'ecstg'; w.setAttribute('data-k', kind); c.className = 'ecstg-card'; c.setAttribute('role', 'dialog'); c.setAttribute('aria-label', title); h.textContent = title; p.textContent = text; a.className = 'ecstg-acts';
    btns.forEach(function (x) { btn(a, x[0], x[1], x[2], function () { w.remove(); x[3](); sync(); }); }); c.appendChild(h); c.appendChild(p); c.appendChild(a); w.appendChild(c); document.body.appendChild(w);
  }
  function begin(G, s) { G.stg = { s: s, card: 'open', f: G.fights, t: 0 }; put(G); }
  function sync() {
    var G = g(), old = document.querySelector('.ecstg'), bar = document.getElementById('ecstgbar');
    if (!on() || G.scr === 'over') { if (old) old.remove(); if (bar) bar.remove(); return; }
    if (!G.stg) begin(G, 1);
    var S = G.stg, h = G.hs[0];
    if (S.card !== 'open') { if (G.scr === 'battle' && G.b) { S.t = G.b.turn; if (S.hp == null) S.hp = h.hp; }
      if (S.s < 4 && G.scr !== 'battle' && G.fights > S.f && S.card !== 'done') { S.card = 'done'; put(G); } }
    var hud = document.querySelector('.gx-bar');
    if (!bar && hud) { bar = document.createElement('div'); bar.id = 'ecstgbar'; document.body.appendChild(bar); }
    if (bar) { var t = 'Stage ' + S.s + ' of 4: ' + N[S.s]; if (bar.textContent !== t) bar.textContent = t; }
    if (old && old.getAttribute('data-k') !== S.card) { old.remove(); old = null; }
    if (old || !S.card || UI.busy) return;
    if (S.card === 'open') card('open', 'Stage ' + S.s + ' of 4: ' + N[S.s], NEW[S.s], [['stgGo', 'Start', 'primary', function () { S.card = ''; put(G); }]].concat(S.s < 4 ? [['stgSkip', 'I know this', 'alt', function () { begin(G, S.s + 1); }]] : []));
    else if (S.card === 'done') { var lost = Math.max(0, (S.hp == null ? h.hp : S.hp) - h.hp);
      card('done', 'Stage ' + S.s + ' done', 'You won in ' + S.t + (S.t === 1 ? ' turn' : ' turns') + ', lost ' + lost + ' HP and have ' + h.hp + ' of ' + h.mhp + '. Next: Stage ' + (S.s + 1) + ' of 4: ' + N[S.s + 1] + '.', [['stgNext', 'Go on', 'primary', function () { begin(G, S.s + 1); }]]); }
  }
  UI.stageSync = sync;
  setInterval(sync, 250);
})();
