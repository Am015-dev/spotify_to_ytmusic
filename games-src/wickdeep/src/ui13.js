// ui13: ILLUSTRATED CAMPAIGN MAP (fix1 M2). Replaces the numbered button grid with a parchment map: one region per act,
// location pins (open / cleared with a star / locked / boss) joined by the branching unlock paths from the scenario list,
// the next location pulses, a tap opens its briefing. The map scrolls when taller than the screen. Reads D.SCEN_LIST, never edits it.
(function () {
  if (!window.WD_MAP) return;
  // pin spots inside an act region (x, y as fractions), in scenario order: a winding road
  var SPOT = [[0.2, 0.14], [0.56, 0.2], [0.84, 0.36], [0.52, 0.5], [0.18, 0.64], [0.48, 0.8], [0.82, 0.88], [0.18, 0.92]];
  var TINT = { 1: 'rgba(120,70,20,.18)', 2: 'rgba(40,80,140,.20)', 3: 'rgba(40,110,60,.20)', 4: 'rgba(30,10,40,.38)' };
  var ACTN = ['', 'Act I · The Cellars', 'Act II · The Drowned Abbey', 'Act III · The Saltmarsh', 'Act IV · The Unlit'];
  if (window.WDS) WDS.ACTS.forEach(function (A) { ACTN[A.a] = 'Act ' + ['I', 'II', 'III', 'IV'][A.a - 1] + ' · ' + A.title; });
  var ST = function (s) { return window.WDS ? WDS.state(CAMP, s) : CAMP.done[s.id] ? 'done' : CAMP.unlocked.indexOf(s.id) >= 0 ? 'open' : 'hidden'; };
  function build() {
    var S = window.WD_STORY || { acts: {} }, list = D.SCEN_LIST, pos = {}, RH = 560, wrap = el('div', 'wmap');
    var nx = CAMP.story && CAMP.story.next, open = function (id) { return CAMP.unlocked.indexOf(id) >= 0; };
    var cur = nx && open(nx) && !CAMP.done[nx] ? nx : (list.filter(function (s) { return open(s.id) && !CAMP.done[s.id]; })[0] || {}).id;
    var acts = [1, 2, 3, 4], H = acts.length * RH;
    acts.forEach(function (a, ai) {
      var r = el('section', 'wreg'); r.style.cssText = 'top:' + ai * RH + 'px;height:' + RH + 'px;--tint:' + TINT[a];
      r.innerHTML = '<h3 class="wact">' + esc(ACTN[a]) + '</h3>' + (S.acts[a] && S.acts[a].l ? '<p class="wline">' + esc(S.acts[a].l) + '</p>' : '');
      wrap.appendChild(r);
      list.filter(function (s) { return s.act === a; }).forEach(function (s, i) { var p = SPOT[i % SPOT.length]; pos[s.id] = { x: p[0], y: (ai * RH + 118 + p[1] * (RH - 158)) / H }; });
    });
    // roads: every unlock edge, solid once the start is cleared
    var svg = '<svg class="wroads" viewBox="0 0 1000 ' + H + '" preserveAspectRatio="none" aria-hidden="true">';
    // story branches (unlockIf): drawn only once that path is open or closed to you
    var edges = []; list.forEach(function (s) { (s.unlock || []).forEach(function (t) { edges.push([s, t]); }); Object.keys(s.unlockIf || {}).forEach(function (f) { s.unlockIf[f].forEach(function (t) { if (ST(D.SCEN[t]) !== 'hidden') edges.push([s, t]); }); }); });
    edges.forEach(function (e) { var s = e[0], t = e[1]; (function () {
      var a = pos[s.id], b = pos[t]; if (!a || !b || ST(D.SCEN[t]) === 'hidden' && D.SCEN[t].needs) return;
      var x1 = a.x * 1000, y1 = a.y * H, x2 = b.x * 1000, y2 = b.y * H, mx = (x1 + x2) / 2 + (y2 - y1) * 0.25, my = (y1 + y2) / 2;
      svg += '<path class="' + (CAMP.done[s.id] && ST(D.SCEN[t]) !== 'locked' ? 'on' : '') + '" d="M' + x1 + ' ' + y1 + ' Q' + mx + ' ' + my + ' ' + x2 + ' ' + y2 + '"/>';
    })(); });
    wrap.insertAdjacentHTML('beforeend', svg + '</svg>');
    list.forEach(function (s) {
      var p = pos[s.id], st = ST(s); if (!p || st === 'hidden' && s.needs) return;   // a branch you have not reached: no spoiler
      var o = open(s.id), d = !!CAMP.done[s.id], img = d ? 'node-done' : !o ? 'node-locked' : s.boss ? 'node-boss' : 'node-open';
      var b = el('button', 'node pin' + (d ? ' done' : o ? ' open' : ' locked') + (s.boss ? ' boss' : '') + (s.id === cur ? ' cur' : ''));
      b.type = 'button'; b.style.left = (p.x * 100) + '%'; b.style.top = (p.y * 100) + '%';
      b.setAttribute('aria-label', s.id + '. ' + s.n + (d ? ', cleared' : o ? ', open' : ', locked'));
      b.innerHTML = '<span class="pcoin" style="background-image:url(' + WD_MAP[img] + ')"><span class="no">' + s.id + '</span></span>' +
        (d ? '<span class="pstar" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M12 2l3 7 7 .6-5.3 4.7 1.6 7.2L12 17.8 5.7 21.5l1.6-7.2L2 9.6 9 9z"/></svg></span>' : '') +
        '<span class="pname">' + esc(o || d ? s.n : st === 'locked' ? s.n + ' (' + WDS.lockText(s) + ')' : 'Locked') + (s.boss ? ' <em>boss</em>' : s.side ? ' <em>side</em>' : '') + '</span>';
      if (o || d) b.addEventListener('click', function () { showBrief(s.id); }); else b.disabled = true;
      wrap.appendChild(b);
    });
    wrap.style.height = H + 'px'; wrap.style.setProperty('--wdparch', 'url(' + WD_MAP.parchment + ')');
    return wrap;
  }
  var _sc = showCamp; showCamp = function () {
    _sc();
    var s = $('camp'); if (!s || !CAMP) return;
    var old = s.querySelectorAll('.chap, .sact, .nodes'); if (!old.length) return;
    var m = build(); s.insertBefore(m, old[0]); old.forEach(function (e) { e.remove(); });
    var c = m.querySelector('.pin.cur.open') || m.querySelector('.pin.open') || m.querySelector('.pin.cur'); if (c) setTimeout(function () { s.scrollTop = Math.max(0, c.offsetTop + m.offsetTop - s.clientHeight / 2); }, 30);
  };
  if (window.WDUI) WDUI.showCamp = function () { showCamp(); };   // ui3 exported the first version
})();
