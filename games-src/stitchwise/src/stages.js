// The guided first game shown as four stages: stage line, opening and closing card, two one-time notes, "I know this" and coming back.
var OSTAGE = (function () {
  var NAMES = ['Sew a patch', 'Time and buttons', 'Bonus squares', 'Finish and score'], KEY = 'sw_first';
  var STAGE = { buy: 0, rotate: 0, place: 0, pay: 0, time: 1, advance: 1, income: 1, leather: 2, leather2: 2, bonus: 2, flip: 2, place2: 2, sew2: 2, end: 3 };
  var OPEN = ['New: patches and buttons, the money. Faded squares are already sewn. Goal: fill the gold gaps.',
    'New: time and income. Goal: Advance for buttons and pass a gold button spot.',
    'New: the free leather patch and the 7x7 bonus. Goal: fill your square.',
    'New: the end of the game. Goal: reach the end and count your points.'];
  var NOTES = { income: ['Time gives Marden turns; buttons on patches keep paying you.', '#offers'], bonus: ['At the end every empty square costs you 2 points.', '#quilt'] };
  var shown, told, jump, timer, lit = null;
  function $(s) { return document.querySelector(s); }
  function title(n) { return 'Stage ' + (n + 1) + ' of 4: ' + NAMES[n]; }
  function saved() { try { return +localStorage.getItem(KEY) || 0; } catch (e) { return 0; } }
  function save(n) { try { if (n) localStorage.setItem(KEY, n); else localStorage.removeItem(KEY); } catch (e) {} }
  function label() { var n = saved(); return n ? 'First game: continue stage ' + (n + 1) + ' of 4' : 'First game: learn in 4 stages'; }
  function close() { var c = $('#stcard'); if (c) c.remove(); }
  function card(head, lines, btn, go, skip) {
    close();
    var c = document.createElement('div'); c.id = 'stcard';
    c.innerHTML = '<div class="stbox" role="dialog" aria-label="' + head + '"><b>' + head + '</b>' + lines.map(function (l) { return '<p>' + l + '</p>'; }).join('') +
      '<button class="btn go" data-st="go">' + btn + '</button>' + (skip ? '<button class="btn" data-st="skip">I know this</button>' : '') + '</div>';
    document.body.appendChild(c);
    c.onclick = function (e) { e.stopPropagation(); var b = e.target.closest('button'); if (!b) return; close(); if (b.dataset.st === 'skip') skip(); else go(); };
  }
  function opening(n) { card(title(n), [OPEN[n]], 'Play', function () {}, function () { if (n < 3) { jump = n + 1; drive(); } else { save(0); t2Real(); } }); }
  // plays the taught moves of the stages being passed over, so the game goes on from the same place
  function drive() {
    clearInterval(timer); document.documentElement.classList.add('stjump');
    var pressed = null;
    timer = setInterval(function () {
      var st = t2Step();
      if (!st || !G) return stop();
      if (STAGE[st.id] >= jump) return stop();
      var rest = $('#rvrest'); if (rest) return rest.click();   // the rival's move waits for a tap
      if (UI.busy) return;
      if (st.btn) { if (!T2.pressed) t2Next(); return; }
      if (!t2Mine()) return;
      if (st.gap) { var h = T2[st.gap], c = curCells() || [];
        if (st.id === 'pay' || st.id === 'sew2') { var sew = $('[data-a=sew]'); if (sew) sew.click(); return; }
        UI.gx = Math.min.apply(null, h.map(function (q) { return q[0]; })) - Math.min.apply(null, c.map(function (q) { return q[0]; }));
        UI.gy = Math.min.apply(null, h.map(function (q) { return q[1]; })) - Math.min.apply(null, c.map(function (q) { return q[1]; }));
        render(); return; }
      if (st.id === 'leather2') { if (T2.hl) doLeather(T2.hl[0], T2.hl[1]); return; }
      var t = t2Target(), key = st.id + ':' + G.log.length + ':' + UI.o;
      if (t && key !== pressed) { pressed = key; t.click(); }
    }, 150);
    function stop() { clearInterval(timer); jump = 0; shown = -1; document.documentElement.classList.remove('stjump'); if (t2Step()) enter(); }
  }
  function begin() { clearInterval(timer); close(); shown = -1; told = {}; jump = 0; var n = saved(); if (n) { jump = n; drive(); } else enter(); }
  // called at every new step of the lesson
  function enter() {
    var st = t2Step(); if (!st || jump) return;
    var n = STAGE[st.id]; if (n === shown) return;
    var from = shown; shown = n; save(n);
    if (from >= 0 && from === n - 1) {
      var b = G.btn[0], have = ' You have ' + b + (b === 1 ? ' button.' : ' buttons.'), done = ['You sewed your first patch.', 'You passed a gold spot.', 'Your 7x7 square is full: +7.'][from] + have;
      card('Stage ' + (from + 1) + ' done', [done, 'Next: ' + title(n) + '.'], 'Next stage', function () { opening(n); });
    } else opening(n);
  }
  function unlight() { if (lit) lit.classList.remove('stlit'); lit = null; var el = $('#stnote'); if (el) el.remove(); }
  // called on every redraw of the lesson line: the stage line, and the note of this step beside its thing
  function show(box) {
    var st = t2Step(); if (!st) return;
    var el = box.querySelector('#stline'); if (!el) { el = document.createElement('span'); el.id = 'stline'; box.insertBefore(el, box.firstChild); }
    var t = title(STAGE[st.id]); if (el.textContent !== t) el.textContent = t;
    var note = NOTES[st.id]; if (note && told[st.id] === undefined && !jump) told[st.id] = true;
    var at = note && !$('#stcard') && !jump && !UI.busy && $(note[1]);
    if (!at || !at.getBoundingClientRect().width) return unlight();
    var n = $('#stnote'); if (!n) { n = document.createElement('div'); n.id = 'stnote'; n.textContent = note[0]; document.body.appendChild(n); }
    if (lit !== at) { if (lit) lit.classList.remove('stlit'); lit = at; at.classList.add('stlit'); }
    var r = at.getBoundingClientRect(), w = n.offsetWidth, h = n.offsetHeight;
    var x = Math.max(4, Math.min(innerWidth - w - 4, r.left + r.width / 2 - w / 2)), y = r.top - h - 8;
    if (y < 4) y = r.bottom + 8 + h < innerHeight ? r.bottom + 8 : r.top + 8;
    n.style.left = Math.round(x) + 'px'; n.style.top = Math.round(y) + 'px';
  }
  function end() { clearInterval(timer); jump = 0; close(); unlight(); document.documentElement.classList.remove('stjump'); }
  return { begin: begin, enter: enter, show: show, end: end, label: label, finish: function () { save(0); } };
})();
