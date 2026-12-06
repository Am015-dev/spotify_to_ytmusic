/* Dice you can see. Every roll (action dice, the hunt, battle rounds) tumbles as 3D cubes in a tray over the map (#dtray),
   bounces, settles, then fades. Pointer-events none: it never blocks a tap. Under the fake clock (UI.fast), reduced motion or
   Menu > Fast dice the cubes land at once. DICE.last records what was shown (tests read it). */
var DICE = (function () {
  var D = { last: null, quick: false, DU: 1300 };   // tumble 1.3 s, eased out (keyframes dttumble)
  try { D.quick = localStorage.getItem('gw-fastdice') === '1'; } catch (e) { }
  // what each face is for: the word on the die, a 2-3 word use on the tray chip, a full line for the first-time card
  D.WORD = { C: 'Hero', A: 'March', M: 'Rally', X: 'Troops', E: 'Card', W: 'Any', Y: 'Eye' };
  D.SHORT = { D: { C: 'lantern, heroes', A: 'march, attack', M: 'wake, troops', X: 'troops, march', E: 'draw, play', W: 'any face' },
    G: { C: 'captains', A: 'march, attack', M: 'wake, troops', X: 'troops, march', E: 'draw, play', Y: 'hunts lantern' } };
  D.USE = { D: { C: 'Walk the Company (the lantern) one step, or move a hero.', A: 'March your armies or attack.', M: 'Wake a nation for war, or raise new troops.',
    X: 'Raise troops OR march an army: your choice.', E: 'Draw a card, or play one from your hand.', W: 'Turns into any face you need, or calls a new hero.' },
    G: { C: 'Move your captains or fly the Shade Riders.', A: 'March your armies or attack.', M: 'Wake a nation for war, or raise new troops.',
    X: 'Raise troops OR march an army: your choice.', E: 'Draw a card, or play one from your hand.', Y: 'Goes to the hunt: more eyes on the Company.' } };
  D.word = function (f) { return D.WORD[f] || f; };
  D.short = function (s, f) { return (D.SHORT[s] || {})[f] || ''; };
  D.use = function (s, f) { return (D.USE[s] || {})[f] || ''; };
  var PIP = { 1: [5], 2: [3, 7], 3: [3, 5, 7], 4: [1, 3, 7, 9], 5: [1, 3, 5, 7, 9], 6: [1, 3, 4, 6, 7, 9] };
  var FT = ['rotateY(0deg)', 'rotateY(180deg)', 'rotateY(90deg)', 'rotateY(-90deg)', 'rotateX(90deg)', 'rotateX(-90deg)'];
  function still() { try { if (UI.fast || (window.PACE && PACE.mode() === 'instant') || document.documentElement.classList.contains('nofx') || matchMedia('(prefers-reduced-motion: reduce)').matches) return true; } catch (e) { } return false; }
  function pips(v) { var h = '<span class="pp">'; for (var k = 1; k <= 9; k++) h += '<i' + (PIP[v].indexOf(k) >= 0 ? ' class="on"' : '') + '></i>'; return h + '</span>'; }
  function faceHtml(kind, side, x) { return kind === 'd6' ? pips(x) : ico(FACE_ICON[x], FACE_INK[x] || '#1f1812', 30); }
  function cube(kind, side, x, i, cfg) {
    var others = kind === 'd6' ? [1, 2, 3, 4, 5, 6].filter(function (v) { return v !== x; }) : (FACES[side] || []).filter(function (f) { return f !== x; }).concat(['C', 'M', 'E']);
    var h = '';
    for (var k = 0; k < 6; k++) h += '<span class="fc" style="transform:' + FT[k] + ' translateZ(var(--hz))">' + faceHtml(kind, side, k ? others[(k - 1) % others.length] : x) + '</span>';
    var e = mk('span', 'd3 ' + (side === 'G' ? 'g' : 'd') + (kind === 'd6' ? ' d6' : ''), '<span class="cube">' + h + '</span><span class="sh"></span>' + (kind === 'd6' ? '' : '<b class="dl">' + D.word(x) + '</b>'));
    e.dataset[kind === 'd6' ? 'v' : 'f'] = x;
    var sp = function () { return (360 + Math.floor(Math.random() * 3) * 360) * (Math.random() < .5 ? -1 : 1) + 'deg'; };
    e.style.setProperty('--rx', sp()); e.style.setProperty('--ry', sp()); e.style.setProperty('--rz', (Math.random() * 90 - 45).toFixed(0) + 'deg');
    e.style.setProperty('--dl', cfg.dl + 'ms'); e.style.setProperty('--du', cfg.du + 'ms');
    return e;
  }
  /* rattle: a few short clicks while the dice tumble, a soft thock as each lands (synth, honours the sound switch) */
  function rattle(n, du) {
    if (!SND.on || UI.fast) return;
    try { var C = SND.ctx || (SND.ctx = new (window.AudioContext || window.webkitAudioContext)()), t = C.currentTime, k = Math.min(10, 4 + n);
      for (var i = 0; i < k; i++) { var o = C.createOscillator(), g = C.createGain(), s = t + Math.random() * du * .6 / 1000; o.type = 'square'; o.frequency.value = 900 + Math.random() * 1600; o.connect(g); g.connect(C.destination); g.gain.setValueAtTime(.0001, s); g.gain.exponentialRampToValueAtTime(.05, s + .003); g.gain.exponentialRampToValueAtTime(.0001, s + .03); o.start(s); o.stop(s + .04); }
      var o2 = C.createOscillator(), g2 = C.createGain(), s2 = t + du / 1000 * .62; o2.type = 'sine'; o2.frequency.setValueAtTime(160, s2); o2.frequency.exponentialRampToValueAtTime(70, s2 + .12); o2.connect(g2); g2.connect(C.destination); g2.gain.setValueAtTime(.0001, s2); g2.gain.exponentialRampToValueAtTime(.18, s2 + .01); g2.gain.exponentialRampToValueAtTime(.0001, s2 + .16); o2.start(s2); o2.stop(s2 + .18);
    } catch (e) { }
  }
  /* rows: [{ label, side, kind: 'act'|'d6', dice: [face or 1-6], need, rr: [indexes re-rolled], note }]; opts: { kind, title, result, hold }
     returns the ms until the dice have settled (0 when still) */
  D.roll = function (rows, opts) {
    opts = opts || {};
    var tr = document.getElementById('dtray'); if (!tr) { tr = mk('div', '', ''); tr.id = 'dtray'; tr.setAttribute('aria-live', 'polite'); document.body.appendChild(tr); }
    try { var tb = document.getElementById('tbar'), bd = document.getElementById('board').getBoundingClientRect(); tr.style.top = Math.round((tb ? tb.getBoundingClientRect().bottom : 56) + 8) + 'px'; tr.style.left = Math.round(bd.left + bd.width / 2) + 'px'; } catch (e) { }
    clearTimeout(D.t1); clearTimeout(D.t2); (D.tt || []).forEach(clearTimeout); D.tt = [];
    var st = still() || !!opts.still, sc = D.quick ? .45 : 1, n = 0; rows.forEach(function (r) { n += r.dice.length; });
    var stag = n > 8 ? 18 : n > 5 ? 28 : 40, du = Math.round(D.DU * sc), maxEnd = 0;
    tr.innerHTML = (opts.title ? '<p class="dt-t">' + opts.title + '</p>' : '');
    tr.dataset.kind = opts.kind || 'act'; tr.dataset.settled = st ? '1' : '0'; tr.className = 'on' + (st ? ' still' : '');
    var rec = { kind: opts.kind || 'act', rows: [], t0: performance.now(), settled: st, settleMs: 0 };
    var idx = 0;
    rows.forEach(function (r) {
      var row = mk('div', 'dt-row ' + (r.side === 'G' ? 'g' : 'd'), '<span class="dt-l">' + r.label + '</span>'), box = mk('span', 'dt-dice', ''), cnt = null, hits = 0;
      var need = r.need || 7, ok = function (v) { return v !== 1 && v >= need; };
      r.dice.forEach(function (x, i) {
        var dl = Math.round(idx * stag * sc), c = cube(r.kind || 'act', r.side, x, i, { dl: dl, du: du }); idx++;
        var end = dl + du + ((r.rr || []).indexOf(i) >= 0 ? Math.round(220 * sc) : 0); if (end > maxEnd) maxEnd = end;
        if ((r.rr || []).indexOf(i) >= 0) { c.classList.add('rr'); c.insertAdjacentHTML('beforeend', '<em class="rrb">re-roll</em>'); }
        var land = function () { c.classList.add('down'); if (r.kind === 'd6') { c.classList.add(ok(x) ? 'hit' : 'miss'); if (ok(x)) { hits++; if (cnt) cnt.textContent = hits + (hits === 1 ? ' hit' : ' hits'); } } };
        if (st) land(); else D.tt.push(setTimeout(land, end));
        box.appendChild(c);
      });
      row.appendChild(box);
      if (r.kind === 'd6') { cnt = mk('b', 'dt-c', st ? hits + (hits === 1 ? ' hit' : ' hits') : '0 hits'); row.appendChild(cnt); }
      if (r.note) row.appendChild(mk('span', 'dt-n', r.note));
      tr.appendChild(row);
      rec.rows.push({ side: r.side, kind: r.kind || 'act', dice: r.dice.slice(), hits: r.kind === 'd6' ? r.dice.filter(ok).length : null });
    });
    if (opts.result) tr.appendChild(mk('p', 'dt-r', opts.result));
    D.last = rec;
    var settle = function () { tr.dataset.settled = '1'; tr.classList.add('done'); rec.settled = true; rec.settleMs = Math.round(performance.now() - rec.t0); };
    if (st) settle(); else { tr.classList.add('shake'); rattle(n, du); D.t1 = setTimeout(settle, maxEnd + 20); }
    if (opts.keep) return st ? 0 : maxEnd;   // the caller clears it (roll.js: Got it)
    var hold = (opts.hold != null ? opts.hold : 900) * (D.quick ? .5 : 1);
    D.t2 = setTimeout(function () { tr.classList.add('out'); D.tt.push(setTimeout(function () { tr.className = ''; }, 260)); }, (st ? (UI.fast ? 1500 : 900) : maxEnd) + hold);
    return st ? 0 : maxEnd;
  };
  /* the same cubes inside another box (the battle scene, the hunt moment): animate once per key, settled on every later paint */
  D.seen = {};
  D.fill = function (box, o) {
    if (!box) return 0; var sk = o.key + '|' + o.side, st = still() || D.seen[sk], sc = D.quick ? .45 : 1, du = Math.round(D.DU * sc), need = o.need || 7, ok = function (v) { return v !== 1 && v >= need; }, hits = 0, maxEnd = 0;
    D.seen[sk] = 1; box.innerHTML = ''; box.classList.add('dfill');
    var cnt = mk('b', 'dt-c', '0 hits');
    o.dice.forEach(function (v, i) {
      var dl = Math.round(i * 45 * sc), c = cube('d6', o.side, v, i, { dl: dl, du: du }), rr = (o.rr || []).indexOf(i) >= 0, end = dl + du + (rr ? Math.round(220 * sc) : 0); if (end > maxEnd) maxEnd = end;
      if (rr) { c.classList.add('rr'); c.insertAdjacentHTML('beforeend', '<em class="rrb">re-roll</em>'); }
      if (st) c.querySelector('.cube').style.animation = 'none';
      var land = function () { c.classList.add('down', ok(v) ? 'hit' : 'miss'); if (ok(v)) { hits++; cnt.textContent = hits + (hits === 1 ? ' hit' : ' hits'); } };
      if (st) land(); else (D.tt = D.tt || []).push(setTimeout(land, end));
      box.appendChild(c);
    });
    box.appendChild(cnt);
    var rec = { kind: o.kind, rows: [{ side: o.side, kind: 'd6', dice: o.dice.slice(), hits: o.dice.filter(ok).length }], t0: performance.now(), settled: !!st, settleMs: 0 };
    if (!D.last || D.last.key !== o.key) { D.last = rec; rec.key = o.key; } else if (D.last.rows.length < 2 && D.last.key === o.key && o.side !== D.last.rows[0].side) D.last.rows.push(rec.rows[0]);
    if (!st) { rattle(o.dice.length, du); setTimeout(function () { var L = D.last; if (L && L.key === o.key && !L.settled) { L.settled = true; L.settleMs = Math.round(performance.now() - L.t0); } }, maxEnd + 20); }
    return st ? 0 : maxEnd;
  };
  D.hide = function () { var tr = document.getElementById('dtray'); if (tr) tr.className = ''; var e = document.getElementById('dexp'); if (e) e.classList.remove('on'); };
  /* first time a face shows up for this player: one card listing the new faces and what they do (3 s, tap to close, never again) */
  D.explain = function (side, faces) {
    if (UI.fast || UI.mode === 'tut' || UI.mode === 'lesson') return;
    var sc = document.getElementById('sscene'), tries = arguments[2] || 0;
    if (sc && sc.classList.contains('on')) { if (tries < 30) setTimeout(function () { D.explain(side, faces, tries + 1); }, 600); return; }   // never over the battle or hunt scene
    var fresh = []; faces.forEach(function (f) { var k = 'gw-dexp-' + side + f, seen = true; try { seen = !!localStorage.getItem(k); if (!seen) localStorage.setItem(k, '1'); } catch (e) { } if (!seen && fresh.indexOf(f) < 0 && D.use(side, f)) fresh.push(f); });
    if (!fresh.length) return;
    var e = document.getElementById('dexp'); if (!e) { e = mk('div', '', ''); e.id = 'dexp'; e.setAttribute('role', 'note'); document.body.appendChild(e); }
    e.innerHTML = '<p class="dx-t">What your dice do</p>' + fresh.map(function (f) { return '<div class="dx-r"><span class="dx-i">' + ico(FACE_ICON[f], FACE_INK[f] || '#1f1812', 28) + '</span><b>' + D.word(f) + '</b><span>' + D.use(side, f) + '</span></div>'; }).join('');
    try { var dk = document.getElementById('dock'), r = dk.getBoundingClientRect(), md = document.getElementById('mydice').getBoundingClientRect();
      if (r.top < innerHeight * .5 && r.left > 300) { e.classList.add('dpc'); e.style.bottom = 'auto'; e.style.top = Math.round(md.height ? md.top : r.top + 150) + 'px'; e.style.left = Math.round(r.left - 12) + 'px'; }   // PC: dock is the side panel, card sits beside the dice
      else { e.classList.remove('dpc'); e.style.top = 'auto'; e.style.left = ''; e.style.bottom = Math.round(innerHeight - r.top + 8) + 'px'; } } catch (x) { }
    e.classList.add('on'); e.onclick = function () { e.classList.remove('on'); };
    clearTimeout(D.t3); D.t3 = setTimeout(function () { e.classList.remove('on'); }, 3000 + 600 * Math.max(0, fresh.length - 2));
  };
  D.cube = cube; D.rattle = rattle; D.isStill = still;
  D.setQuick = function (v) { D.quick = !!v; try { localStorage.setItem('gw-fastdice', v ? '1' : '0'); } catch (e) { } };
  return D;
})();
