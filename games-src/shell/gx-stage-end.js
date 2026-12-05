// ---------- GXSE: the stage-end and stage-start cards for journeys / campaigns (shared, opt-in, no dependencies) ----------
// One look in every game: a full-screen card over the board. Result: banner (art) + Win/Lose title, 3 stars (each says why;
// unearned ones dim with how to earn them), reward count-up, a strip showing where the stage sits on the journey, ONE big
// primary button (Next stage / Try again) plus small Replay and Journey map. Start: goal + the 3 stars you can earn + Play.
// Docs: games-src/JOURNEY-END.md. Pure helpers (next, rows, strip) are node-safe: require('./gx-stage-end.js').
(function (root) {
  'use strict';
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  // ---- pure helpers ----
  // the stage after index i in an ordered id list: {last:true} | {id, locked, why}
  function next(ids, i, isOpen, why) {
    if (i < 0 || i + 1 >= ids.length) return { last: true };
    var id = ids[i + 1], open = !!isOpen(id);
    return { id: id, locked: !open, why: open ? '' : (why ? why(id) : 'Locked') };
  }
  // star rows: defs = [{text, how?}] x3, got = [bool,bool,bool]
  function rows(defs, got) { return defs.map(function (d, k) { return { text: d.text, want: d.want, how: d.how || d.text, got: !!(got && got[k]) }; }); }
  // a window of journey nodes around index i (max n), each {label, stars, state: done|cur|next|lock|open}
  function strip(nodes, i, n) {
    n = n || 7; var a = Math.max(0, Math.min(i - Math.floor(n / 2) + 1, nodes.length - n)), b = Math.min(nodes.length, a + n);
    return { from: a, items: nodes.slice(a, b) };
  }
  var STAR = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.2l2.9 6.1 6.7.8-4.9 4.6 1.3 6.6L12 17l-6 3.3 1.3-6.6L2.4 9.1l6.7-.8z"/></svg>';
  var LOCK = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 10V7a5 5 0 0110 0v3h1.5v11h-13V10zm2 0h6V7a3 3 0 00-6 0z"/></svg>';
  var instant = function () { try { return !!(navigator.webdriver || (matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) || root.GXSE_INSTANT); } catch (e) { return true; } };
  var host = null, acts = {}, timers = [];
  function mount(html, cls, theme) {
    if (!host) {
      host = document.createElement('div'); host.id = 'gxse'; host.hidden = true; document.body.appendChild(host);
      host.addEventListener('click', function (ev) { var b = ev.target.closest && ev.target.closest('[data-se]'); if (!b || b.disabled) return; ev.preventDefault(); ev.stopPropagation(); var f = acts[b.dataset.se]; close(); if (f) f(); });
      document.addEventListener('keydown', function (ev) { if (host.hidden) return; if (ev.key === 'Enter') { var p = host.querySelector('.gxse-go:not([disabled])'); if (p) { ev.preventDefault(); p.click(); } } else if (ev.key === 'Escape') { var m = host.querySelector('[data-se="map"],[data-se="back"]'); if (m) { ev.preventDefault(); m.click(); } } });
    }
    timers.forEach(clearTimeout); timers = [];
    host.className = cls + (instant() ? ' gxse-now' : ''); host.setAttribute('style', theme || ''); host.innerHTML = html; host.hidden = false;
    document.body.classList.add('gxse-open');
    var go = host.querySelector('.gxse-go'); if (go) try { go.focus({ preventScroll: true }); } catch (e) {}
    return host;
  }
  function close() { if (!host) return; timers.forEach(clearTimeout); timers = []; host.hidden = true; host.innerHTML = ''; document.body.classList.remove('gxse-open'); }
  function theme(o) { var t = o.theme || {}, s = ''; if (o.art) s += '--gxse-art:' + (/^var\(--[\w-]+\)$/.test(o.art) ? o.art : "url('" + String(o.art).replace(/'/g, '') + "')") + ';'; for (var k in t) s += '--gxse-' + k + ':' + t[k] + ';'; return s; }
  function banner(o, title, sub) {
    return '<div class="gxse-ban' + (o.art ? ' art' : '') + '"><small>' + esc(o.kicker || '') + '</small><h2>' + esc(title) + '</h2>' + (sub ? '<p>' + esc(sub) + '</p>' : '') + '</div>';
  }
  function starList(list, mode) {
    return '<ol class="gxse-stars">' + list.map(function (r, k) {
      var on = mode === 'start' || r.got;
      return '<li class="' + (mode === 'start' ? 'can' : r.got ? 'on' : 'off') + '" style="--k:' + k + '"><span class="gxse-st">' + STAR + '</span><span class="gxse-why"><b>' + esc(mode === 'start' && r.want ? r.want : r.text) + '</b>' +
        (mode !== 'start' && !on && r.how !== r.text ? '<small>' + esc(r.how) + '</small>' : '') + '</span></li>';
    }).join('') + '</ol>';
  }
  function stripHtml(p) {
    if (!p || !p.nodes) return '';
    var s = strip(p.nodes, p.i, p.window || 7);
    return '<div class="gxse-strip" aria-label="' + esc(p.label || '') + '"><p>' + esc(p.label || '') + '</p><ol>' + s.items.map(function (nd) {
      return '<li class="' + nd.state + '"><span>' + (nd.state === 'lock' ? LOCK : esc(nd.label)) + '</span>' + (nd.stars ? '<i>' + nd.stars + STAR + '</i>' : '') + '</li>';
    }).join('') + '</ol></div>';
  }
  function countUp(el) {
    var to = +el.dataset.to || 0; if (instant() || to <= 0) { el.textContent = to; return; }
    var t0 = 0, dur = 700; el.textContent = '0';
    var step = function (t) { if (!host || host.hidden || !el.isConnected) return; if (!t0) t0 = t; var f = Math.min(1, (t - t0) / dur); el.textContent = Math.round(to * (1 - Math.pow(1 - f, 3))); if (f < 1) requestAnimationFrame(step); };
    timers.push(setTimeout(function () { requestAnimationFrame(step); }, 350));
  }
  // o: {won, kicker, title?, sub?, art?, theme?, stars:[{text,how,got}], score?, reward?:[{n,label}], extra?, progress?:{label,i,nodes},
  //     next?:{id, locked, why, last}, nextLabel?, hint?, onNext, onReplay, onRetry, onMap, sfx?(k)}
  function result(o) {
    var got = o.stars ? o.stars.filter(function (r) { return r.got; }).length : 0, nx = o.next || { last: true };
    acts = { next: o.onNext, replay: o.onReplay || o.onRetry, retry: o.onRetry || o.onReplay, map: o.onMap };
    var noun = o.noun || 'Stage', title = o.title || (o.won ? (got === 3 ? 'Perfect!' : noun + ' cleared!') : 'Not this time');
    var btns = '', note = '';
    if (o.won) {
      if (!nx.last && !nx.locked && o.onNext) btns += '<button type="button" class="gxse-go pulse" data-se="next">' + esc(o.nextLabel || 'Next ' + noun.toLowerCase()) + '</button>';
      else if (!nx.last && nx.locked) note = '<p class="gxse-lock">' + LOCK + '<span>Next ' + noun.toLowerCase() + ' locked: ' + esc(nx.why) + '</span></p>';
      else if (nx.last) note = '<p class="gxse-lock done">' + esc(o.lastText || 'Last stage done: the journey is complete.') + '</p>';
      var replayFirst = !btns && got < 3;
      btns += '<div class="gxse-row"><button type="button" class="' + (replayFirst ? 'gxse-go' : 'gxse-b') + '" data-se="replay">' + (got < 3 ? 'Replay for more stars' : 'Replay') + '</button>' +
        '<button type="button" class="' + (!btns && !replayFirst ? 'gxse-go' : 'gxse-b') + '" data-se="map">' + esc(o.mapLabel || 'Journey map') + '</button></div>';
    } else {
      btns = '<button type="button" class="gxse-go" data-se="retry">Try again</button><div class="gxse-row">' + (o.more || []).map(function (m, k) { acts['m' + k] = m.on; return '<button type="button" class="gxse-b" data-se="m' + k + '">' + esc(m.label) + '</button>'; }).join('') + '<button type="button" class="gxse-b" data-se="map">' + esc(o.mapLabel || 'Journey map') + '</button></div>';
      if (o.hint) note = '<p class="gxse-hint"><b>Try this:</b> ' + esc(o.hint) + '</p>';
    }
    var rew = (o.reward || []).filter(function (r) { return r && r.n != null; }).map(function (r) { return '<span>+<b class="gxse-n" data-to="' + (+r.n || 0) + '">' + (+r.n || 0) + '</b> ' + esc(r.label) + '</span>'; }).join('');
    var html = '<div class="gxse-card" role="dialog" aria-modal="true" aria-label="' + esc(title) + '">' + banner(o, title, o.sub) +
      '<div class="gxse-body">' + starList(o.stars || [], 'end') +
      (o.score ? '<p class="gxse-score">' + esc(o.score) + '</p>' : '') +
      (rew || o.extra ? '<p class="gxse-rew">' + rew + (o.extra ? '<em>' + esc(o.extra) + '</em>' : '') + '</p>' : '') +
      stripHtml(o.progress) + note + '</div><div class="gxse-acts">' + btns + '</div></div>';
    var h = mount(html, 'gxse-res ' + (o.won ? 'win' : 'lose') + ' s' + got, theme(o));
    [].forEach.call(h.querySelectorAll('.gxse-n'), countUp);
    if (o.sfx && !instant()) (o.stars || []).forEach(function (r, k) { if (r.got) timers.push(setTimeout(function () { try { o.sfx(k); } catch (e) {} }, 250 + k * 350)); });
    return h;
  }
  // o: {kicker, title, goal, stars:[{text}], notes?:[str], art?, theme?, playLabel?, onPlay, onBack, backLabel?}
  function start(o) {
    acts = { play: o.onPlay, back: o.onBack };
    var html = '<div class="gxse-card" role="dialog" aria-modal="true" aria-label="' + esc(o.title) + '">' + banner(o, o.title, '') +
      '<div class="gxse-body"><p class="gxse-goal"><b>Goal</b> ' + esc(o.goal) + '</p>' + (o.notes && o.notes.length ? '<ul class="gxse-notes">' + o.notes.map(function (n) { return '<li>' + esc(n) + '</li>'; }).join('') + '</ul>' : '') +
      '<p class="gxse-sub">Stars you can earn</p>' + starList(o.stars || [], 'start') + stripHtml(o.progress) + '</div>' +
      '<div class="gxse-acts"><button type="button" class="gxse-go" data-se="play">' + esc(o.playLabel || 'Play') + '</button>' +
      (o.onBack ? '<div class="gxse-row"><button type="button" class="gxse-b" data-se="back">' + esc(o.backLabel || 'Journey map') + '</button></div>' : '') + '</div></div>';
    return mount(html, 'gxse-start', theme(o));
  }
  var GXSE = { next: next, rows: rows, strip: strip, result: result, start: start, close: close, isOpen: function () { return !!(host && !host.hidden); } };
  if (typeof module !== 'undefined' && module.exports) module.exports = GXSE; else root.GXSE = GXSE;
})(this);
