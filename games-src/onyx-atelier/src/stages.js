// The guide's ten lessons shown as three stages: bar line, opening and closing card, one-time notes, and coming back to the same place.
var OSTAGE = (function () {
  var NAMES = ['Take gems', 'Buy jewels', 'Ways to win'], FIRST = [0, 2, 7], KEY = 'oa_first';
  var OPEN = ['New: gems, the money here. Goal: take gems in a line to pay for your first jewel.',
    'New: buying, bonuses, gold and Favours. Goal: buy jewels; each makes later ones cheaper.',
    'New: crowns, patrons and three ways to win. Goal: finish this game.'];
  // step -> [text, the thing to light]
  var NOTES = { 1: ['Your scroll is a Favour: one free gem before your move.', '#me .favb, #sfav .sbox'], 2: ['Some jewels carry crowns. Ten crowns win the game.', '#me .race'],
    3: ['Three crowns bring a patron, who gives you points.', '#spat .sbox, #patrons'], 4: ['Gold pays any colour. Keeping a jewel gets you one.', 'gold'],
    5: ['Refill tops up the board; your rival gets a Favour.', '#refillbtn'] };
  var lit = [];
  function $(s) { return document.querySelector(s); }
  function of(step) { return step < FIRST[1] ? 0 : step < FIRST[2] ? 1 : 2; }
  function title(n) { return 'Stage ' + (n + 1) + ' of 3: ' + NAMES[n]; }
  function saved() { try { return JSON.parse(localStorage.getItem(KEY)); } catch (e) { return null; } }
  function save(step, G) { try { localStorage.setItem(KEY, JSON.stringify({ step: step, G: G })); } catch (e) {} }
  function clear() { try { localStorage.removeItem(KEY); } catch (e) {} }
  function label() { var s = saved(); return s && s.step > 0 ? 'First game: continue stage ' + (of(s.step) + 1) + ' of 3' : 'First game: learn in 3 stages'; }
  function card(head, lines, btn, go, skip) {
    close();
    var c = document.createElement('div'); c.id = 'stcard';
    c.innerHTML = '<div class="stbox" role="dialog" aria-label="' + head + '"><b>' + head + '</b>' + lines.map(function (l) { return '<p>' + l + '</p>'; }).join('') +
      '<button class="btn pri" data-st="go">' + btn + '</button>' + (skip ? '<button class="btn" data-st="skip">I know this</button>' : '') + '</div>';
    document.body.appendChild(c);
    c.onclick = function (e) { e.stopPropagation(); var b = e.target.closest('button'); if (!b) return; close(); (b.dataset.st === 'skip' ? skip : go)(); };
  }
  function close() { var c = $('#stcard'); if (c) c.remove(); }
  function opening(n, go, skip) { card(title(n), [OPEN[n]], 'Play', go, skip); }
  function closing(n, G, go) {
    var P = G.pl[0], text = n === 0 ? 'You now hold ' + OE.tokens(P) + ' gems. Gems pay for jewels.' :
      'You own ' + P.cards.length + ' jewel' + (P.cards.length === 1 ? '' : 's') + ', ' + OE.points(P) + ' points and ' + OE.crowns(P) + ' crowns.';
    card('Stage ' + (n + 1) + ' done', [text, 'Next: ' + title(n + 1) + '.'], 'Next stage', go);
  }
  function result(G, full) {
    var rows = [0, 1].map(function (i) { var P = G.pl[i]; return (i ? 'Rival' : 'You') + ': ' + OE.points(P) + ' of 20 points, ' + OE.crowns(P) + ' of 10 crowns, ' + OE.bestColour(P).v + ' of 10 in one colour.'; });
    card(G.over.winner === 0 ? 'You won all 3 stages' : 'Your rival won this one', rows, 'Play the full game', full);
  }
  function bar(step) {
    var el = $('#stline');
    if (step === null) { if (el) el.remove(); note(null); close(); return; }
    if (!el) { el = document.createElement('span'); el.id = 'stline'; $('#logbtn').insertBefore(el, $('#status')); }
    var t = title(of(step)); if (el.textContent !== t) el.textContent = t;
  }
  function unlight() { lit.forEach(function (e) { e.classList.remove('stlit'); }); lit = []; }
  // one note per rule, beside the thing and off the gem board; it stays for the turn it first matters in
  function note(T, step, G, idle) {
    var el = $('#stnote'); unlight();
    if (!T) { if (el) el.remove(); return; }
    var told = T.told || (T.told = {});
    if (NOTES[step] && idle && told[step] === undefined) told[step] = G.n;
    var t = NOTES[step] && told[step] === G.n && idle && !$('#stcard') && !$('.modal') && !$('#sheet') ? NOTES[step] : null;
    var at = t && [].filter.call(document.querySelectorAll(t[1] === 'gold' ? '.cell[data-cell="' + G.board.indexOf('o') + '"]' : t[1]), function (e) { return e.getBoundingClientRect().width; });
    if (!at || !at.length) { if (el) el.remove(); return; }
    if (!el) { el = document.createElement('div'); el.id = 'stnote'; document.body.appendChild(el); }
    if (el.textContent !== t[0]) el.textContent = t[0];
    at = [at[0]]; lit = at; at[0].classList.add('stlit');
    var r = at[0].getBoundingClientRect(), b = $('#board').getBoundingClientRect(), w = el.offsetWidth, h = el.offsetHeight;
    var mx = function (v) { return Math.max(4, Math.min(innerWidth - w - 4, v)); }, cx = mx(r.left + r.width / 2 - w / 2), cy = r.top + r.height / 2 - h / 2;
    var clear = function (p, q) { return p[1] >= 4 && p[1] + h <= innerHeight - 4 && !(p[0] < q.right && p[0] + w > q.left && p[1] < q.bottom && p[1] + h > q.top); };
    var spots = [[cx, r.top - h - 8], [cx, r.bottom + 8], [mx(r.left - w - 8), cy], [mx(r.right + 8), cy], [mx(b.left), b.bottom + 4], [mx(b.right + 6), r.top - h - 8]];
    var spot = spots.filter(function (p) { return clear(p, b) && clear(p, r); })[0] || spots.filter(function (p) { return clear(p, r); })[0] || spots[0], x = spot[0], y = spot[1];
    el.style.left = Math.round(x) + 'px'; el.style.top = Math.round(y) + 'px';
  }
  return { of: of, first: FIRST, opening: opening, closing: closing, result: result, bar: bar, note: note, save: save, saved: saved, clear: clear, label: label };
})();
