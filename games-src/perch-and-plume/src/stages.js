// ===================== stages.js: the first game as four stages (one round each): the bar line, an opening and a closing card per stage, "I know this".
// Called from coach.js (tutStart), flow.js (pump), table.js (render), shelfkit.js (panelUp), screens.js (showTitle). UI.told.stage = the stage whose opening card was read (saved with the game). =====================
var FG = (function () {
  var NAME = ['', 'Birds', 'Eggs', 'Powers', 'Finish'];
  var NEW = ['', 'Take food, then play birds: each scores its yellow number. Goal: play a bird.',
    'Spaces further right cost eggs; the grassland row lays them. Goal: lay an egg.',
    'Brown birds work again whenever you use their row. Goal: use such a row.',
    'Last round, then every kind of point is added. Goal: finish ahead of Pip.'];
  function box() { return document.getElementById('fgcard'); }
  function on() { return !!(G && UI.mode === 'first' && !UI.fast); }
  function T() { return UI.told = UI.told || {}; }
  function close() { var c = box(); if (c) dropEl(c); }
  function card(id, title, lines, btns) {
    close(); $$('.tip').forEach(dropEl);
    var d = document.createElement('div'); d.id = 'fgcard'; d.dataset.card = id;
    d.innerHTML = '<div class="fgbox" role="dialog" aria-label="' + esc(title) + '"><h2>' + esc(title) + '</h2>' + lines.map(function (l) { return Array.isArray(l) ? '<ul class="fgways">' + l.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul>' : '<p>' + esc(l) + '</p>'; }).join('') +
      btns.map(function (b, i) { return '<button type="button" class="btn' + (i ? '' : ' big primary') + '" data-fg="' + b[0] + '">' + esc(b[1]) + '</button>'; }).join('') + '</div>';
    document.body.appendChild(d);
    d.addEventListener('click', function (e) { var b = e.target.closest('[data-fg]'); if (!b) return; sfx('tap'); btns.filter(function (x) { return x[0] === b.dataset.fg; })[0][2](); });
  }
  function open(s) {
    var lines = [NEW[s]];
    if (s === 1) lines.push('Six ways to score:', ['Birds: the yellow number on each', 'Eggs in nests: 1 each', 'Stored food: 1 each', 'Tucked cards: 1 each', 'Round goals: after each round', 'Your bonus card: at the end']);
    card('open' + s, 'Stage ' + s + ' of 4: ' + NAME[s], lines, [['go', 'Start', function () { close(); T().stage = s; save(); render(); pump(); }], ['skip', 'I know this', function () { skip(s); }]]);
  }
  // "I know this": the computer's choice plays both seats to the end of the round, by the same rules
  function skip(s) {
    close(); T().stage = s; UI.tok++; UI.timers.forEach(clearTimeout); UI.timers = []; clearTimeout(UI.pumpT); $$('.aimtag,.fly,.pwb').forEach(dropEl);
    for (var i = 0; i < 600 && G.phase === 'play' && G.round === s - 1; i++) { var who = PP.sideToAct(G); PP.performMove(G, PPAI.choose(G, who, 'easy'), who); }
    G.fx = []; UI.cap = null; UI.need = null; UI.busy = false; UI.V = null; UI.sel = null; UI.undo = []; UI.cube = null; UI.dice = [];
    if (G.phase === 'over') { render(); pump(); return; }
    save(); resume(loadSave());
  }
  function done(s) {
    var p = G.pl[0], res = G.gres[s - 1], lines = [];
    lines.push('You have ' + pl(PP.birds(p).length, 'bird') + ' and ' + pl(PP.eggsOn(p), 'egg') + ' on your mat.');
    if (res) lines.push(PP.GOL[res.gid].n + ': you ' + res.cnt[0] + ', Pip ' + res.cnt[1] + '. Goal points: you ' + res.pts[0] + ', Pip ' + res.pts[1] + '.');
    lines.push('Score now: you ' + PP.scoreOf(G, 0).total + ', Pip ' + PP.scoreOf(G, 1).total + '.', 'Next: Stage ' + (s + 1) + ' of 4: ' + NAME[s + 1] + '.');
    card('done' + s, 'Stage ' + s + ' done', lines, [['go', 'Go on', function () { open(s + 1); }]]);
  }
  function end() {
    var a = G.final[0], b = G.final[1], rows = [['Birds, their yellow numbers', 'birds'], ['Bonus card', 'bonus'], ['Round goals', 'goals'], ['Eggs, 1 each', 'eggs'], ['Stored food, 1 each', 'cache'], ['Tucked cards, 1 each', 'tuck']];
    card('end', 'Stage 4 done: the year is over', rows.map(function (r) { return r[0] + ': you ' + a[r[1]] + ', Pip ' + b[r[1]]; }).concat(['Total: you ' + a.total + ', Pip ' + b.total + '.']),
      [['go', 'See the result', function () { close(); T().end = 1; pump(); }], ['full', 'Play the full game: base box, extras on the title page', function () { close(); T().end = 1; UI.overShown = G; clearSave(); showConfig(true); }]]);
  }
  // what is due between two moves; true = a card is up and the game waits
  function due() {
    if (box()) return true; if (!on() || UI.busy) return false; var s = T().stage;
    if (!s) { open(1); return true; }
    if (G.phase === 'over') { if (T().end || !G.final) return false; end(); return true; }
    if (G.phase === 'play' && G.round + 1 > s) { done(s); return true; }
    return false;
  }
  function bar() { var s = Math.min(G.round + 1, 4); return 'Stage ' + s + ' of 4: ' + NAME[s]; }
  return { due: due, open: open, close: close, on: on, up: function () { return !!box(); }, bar: bar };
})();
