// stages.js: the three rooms of the first game as three stages: an opening card per stage, and each rule said once, when it first matters,
// beside the thing, with the thing lit. enterBoard (ui5) calls WDSTAGES.enter(). The closing card is the room end (ui5 roomEnd).
(function () {
  var CARD = ['', 'Each round: two cards, the top of one, the bottom of the other. Goal: beat both rats.',
    'Card numbers set who acts first, yours and the foe\u2019s. Every attack also flips a luck card. Goal: beat the wight.',
    'Two heroes now, and each picks two cards. Goal: beat all three rats.'];
  var told = {}, note = null, ring = null, since = 0;
  function close() { var c = document.getElementById('fgcard'); if (c) c.remove(); }
  function open(n) {
    close(); hush();
    var d = document.createElement('div'); d.id = 'fgcard';
    d.innerHTML = '<div class="fgbox" role="dialog" aria-label="Stage ' + n + '"><h2>Stage ' + n + ' of 3: ' + esc(WD_STAGES[n]) + '</h2><p>' + esc(CARD[n]) + '</p><button type="button" class="btn go" data-fg="go">Start</button><button type="button" class="btn" data-fg="skip">I know this</button></div>';
    document.body.appendChild(d);
    d.addEventListener('click', function (e) { var b = e.target.closest('[data-fg]'); if (!b) return; var skip = b.dataset.fg === 'skip'; close(); if (skip) document.getElementById('roomskip').click(); });
  }
  window.WDSTAGES = { enter: function () { if (UI.room) { if (UI.room === 1) told = {}; open(UI.room); } else { close(); hush(); } } };
  function hush() { if (note) { note.remove(); note = null; } if (ring) { ring.remove(); ring = null; } }
  function seen(s) { var e = document.querySelector(s); return e && e.getClientRects().length ? e.getBoundingClientRect() : null; }
  function figRect(f) { var p = toScreen(f.pos), b = document.getElementById('board').getBoundingClientRect(); return { left: b.left + p.x - 26, top: b.top + p.y - 26, width: 52, height: 52, right: b.left + p.x + 26, bottom: b.top + p.y + 26 }; }
  // what matters right now: [id, the thing's box, words]
  function due() {
    var A = G.ask, heroes = E.liveHeroes(G), h = heroes[UI.tab] || heroes[0], r, i;
    if (A.h === 'sel' && h) {
      if (!told.init && (UI.sel[h.id] || []).length === 2 && (r = seen('#tray .cd.sel .in'))) return ['init', r, 'Lower number acts first. Your first card sets yours.'];
      if (!told.hand && G.round > 1 && h.disc.length >= 2 && (r = seen('#lrbtn') || seen('#tray .cd'))) return ['hand', r, 'Out of cards? Rest: played ones return, one is lost forever.'];
    }
    if (A.h === 'target' && !told.mods && (r = seen('#mycard'))) return ['mods', r, 'Every attack flips a luck card: more, less or miss.'];
    if (!told.ko) { var k = Object.keys(UI.tglow || {}).filter(function (id) { return UI.tglow[id].kill; })[0], f = k && E.fig(G, k); if (f && f.pos) return ['ko', figRect(f), '\u201cKO?\u201d: this hit can finish that foe.']; }
    for (i = 0; i < G.figs.length; i++) {
      var g = G.figs[i]; if (!g.pos || g.hp <= 0 || !g.cond) continue;
      if (g.cond.imm && !told.imm) return ['imm', figRect(g), 'Stuck: this figure cannot move on its next turn.'];
      if (g.cond.mud && !told.mud) return ['mud', figRect(g), 'Muddle: draws two luck cards, keeps the worse.'];
    }
    var x = [].slice.call(document.querySelectorAll('#tray .cd .xt')).filter(function (e) { return /Stuck|Muddle/.test(e.textContent) && e.getClientRects().length; })[0];
    if (x) { var st = /Stuck/.test(x.textContent), id = st ? 'imm' : 'mud'; if (!told[id]) return [id, x.getBoundingClientRect(), st ? 'Stuck: that figure cannot move on its next turn.' : 'Muddle: draws two luck cards, keeps the worse.']; }
    return null;
  }
  function show() {
    if (note || document.getElementById('fgcard') || !UI.room || !G || G.done || !G.ask || UI.busy || UI.mode !== 'play') return;
    var d = due(); if (!d) return; told[d[0]] = 1; since = Date.now(); var r = d[1];
    ring = document.createElement('div'); ring.id = 'fgring'; ring.style.cssText = 'left:' + (r.left - 5) + 'px;top:' + (r.top - 5) + 'px;width:' + (r.width + 10) + 'px;height:' + (r.height + 10) + 'px'; document.body.appendChild(ring);
    note = document.createElement('div'); note.id = 'fgnote'; note.dataset.id = d[0]; note.setAttribute('role', 'status'); note.textContent = d[2]; document.body.appendChild(note);
    var w = note.offsetWidth, ht = note.offsetHeight, y = r.top - ht - 12; if (y < 56) y = r.top + r.height + 12;
    note.style.left = Math.max(6, Math.min(innerWidth - w - 6, r.left + r.width / 2 - w / 2)) + 'px'; note.style.top = Math.min(y, innerHeight - ht - 6) + 'px';
  }
  // the note goes with a tap after it could be read (3 s); the tap still does what it was aimed at
  document.addEventListener('pointerdown', function () { if (note && Date.now() - since > 3000) setTimeout(hush, 0); }, true);
  setInterval(function () { if (note && (!UI.room || !G || G.done)) hush(); show(); }, 400);
})();
