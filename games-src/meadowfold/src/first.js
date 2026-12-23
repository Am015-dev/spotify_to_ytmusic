// Meadowfold: the first game. ONE real game against an easy rival on the whole real table; three parts explain what matters now, the fourth is the full game.
// A part only decides what the line under the valley explains. Nothing is locked, "I know this" goes on to the next part. Words of a turn stand in the line, never over the board.
var FG = (function () {
  var P = [
    { n: 'landscapes', t: ['Most points win. Landscapes score now, animals score more.', 'Tokens that fit together pay. The line tells you how.', 'Go high: a tree or a mountain 3 high pays 7.'], next: 'Next: animals.' },
    { n: 'animals', t: ['Tap an animal card: your valley shows where it could live.', 'Build its habitat, then the animal moves in and scores.', 'Each animal of a card uncovers a bigger number.'], next: 'Next: your rival and the ending.' },
    { n: 'rival and ending', t: ['The game ends when a valley has only 2 empty hexes.', 'Look at your rival\'s cards. You may take the pocket it needs.', 'Settle your animals before your valley is full.'], next: 'Next: the rest of the game, all yours.' },
    { n: 'the full game', t: [] }];
  var idle = null;
  function on() { return UI.mode === 'first' && !!UI.fg && !!G && !G.over; }
  function saved() { try { return !!localStorage.getItem('mf_save_f'); } catch (e) { return false; } }
  function done() { try { return localStorage.getItem('mf_first') === '1'; } catch (e) { return true; } }
  function finish() { try { localStorage.setItem('mf_first', '1'); localStorage.removeItem('mf_save_f'); } catch (e) { } }
  function start() {
    if (saved() && load('first')) return;
    UI.mode = 'first'; UI.fg = { p: 0, from: 0, lead: 0 };
    newGame({ np: 2, humans: 1, ai: 'easy', side: 'A', spirits: false, seats: [{ name: 'You', ai: null }, { name: 'Rival', ai: 'easy' }] });
  }
  function text() { if (!on()) return ''; return P[UI.fg.p].t[G.seats[0].turns - UI.fg.from] || ''; }
  function go(p) { UI.fg.p = p; UI.fg.from = G.seats[0].turns; }
  // at the one stop after the rival's turn: what the part brought, and what comes next
  function close(say) {
    if (!on() || UI.fg.p > 2 || G.seats[0].turns - UI.fg.from < 3) return say;
    var a = E.score(G.seats[0]), b = E.score(G.seats[1]), top = cats().map(function (c) { return [c[1].toLowerCase(), a[c[0]]]; }).sort(function (x, y) { return y[1] - x[1]; })[0], d = a.total - b.total, nx = P[UI.fg.p].next, n = UI.fg.p + 1;
    go(n);
    return { b: 'Part ' + n + ' done: ' + (d > 0 ? 'you lead ' + a.total + ' to ' + b.total : d < 0 ? 'rival leads ' + b.total + ' to ' + a.total : a.total + ' all'), s: (top[1] ? 'Your ' + top[0] + ' gave most. ' : '') + nx + ' Tap Continue.', done: 1 };
  }
  function bar() {
    var e = $('#fgame'); if (!e) return; var is = on(); e.hidden = !is; document.documentElement.classList.toggle('mf-f', is); if (!is) return;
    e.innerHTML = '<span><b>Part ' + (UI.fg.p + 1) + ' of 4</b> ' + P[UI.fg.p].n + '</span>' + (UI.fg.p < 3 ? '<button type="button" class="btn" id="fgSkip">I know this</button>' : '');
    clearTimeout(idle); if (UI.fg.p < 3) idle = setTimeout(function () { if (on() && myTurn() && !UI.hintMove && !(window.GX && GX.open) && !document.hidden) hint(true); }, 9000);   // nobody moved for a while: show one possible move
  }
  function skip() { if (on() && UI.fg.p < 3) { go(UI.fg.p + 1); render(); } }
  return { on: on, start: start, saved: saved, done: done, finish: finish, text: text, close: close, bar: bar, skip: skip, parts: P };
})();
