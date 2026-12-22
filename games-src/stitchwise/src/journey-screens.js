// ---------- Stitchwise journey screens (window.JYS): the journey map as a screen, the progress save, the title's Journey button. ES5, loaded after journey-ui.js ----------
// Uses window.JOURNEY, JYC (journey-core.js), JY (journey-ui.js), JYMAP (journey-map.js), STORY (journey-story.js), CLOTH, JYSTALL (when it exists), showStart (ui3.js).
var JYS = (function () {
  'use strict';
  var KEY = 'sw_journey', OLD = 'gns-campaign-stitchwise', BAR = 52, N = 30;
  var root = null, bar = null, stage = null, quilt = null, coinsEl = null, stallBtn = null, noteEl = null;
  var noteT = 0, mapCv = null, oldCount = 0, onKey = null, onResize = null, cssDone = false;

  function wide() { return innerWidth >= 1024 && innerWidth > innerHeight; }
  function mk(tag, cls, txt) { var e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; }
  function stopName(i) { return (JOURNEY.stops[i] || {}).name || ''; }
  function won(st, i) { var e = st.done[i]; return !!e && e.w >= 0; }
  function sid(i) { return 's' + (i < 9 ? '0' : '') + (i + 1); }
  function wonIds(st) { var out = []; for (var i = 0; i < N; i++) if (won(st, i)) out.push(sid(i)); return out; }
  function stateOf(st, i, nextI) {
    if (won(st, i)) return 'won';
    if (st.done[i]) return 'walked';
    if (i === nextI) return 'next';
    if (JYC.isOpen(st, i)) return 'open';
    return 'closed';
  }

  // the progress; the first time, the old story (gns-campaign-stitchwise) is converted and saved
  function prog() {
    var raw = null; try { raw = localStorage.getItem(KEY); } catch (e) { }
    if (raw !== null) return JYC.load(raw);
    var st = null; try { st = JYC.convert(JSON.parse(localStorage.getItem(OLD))); } catch (e) { }
    st = st || JYC.fresh();
    oldCount = JYC.count(st);
    JY.save(st);
    return st;
  }

  function cssOnce() { if (!cssDone && window.CLOTH && CLOTH.cssVars) { CLOTH.cssVars(); cssDone = true; } }

  function note(txt, ms) {
    if (!noteEl) return;
    noteEl.textContent = txt; noteEl.classList.add('on');
    clearTimeout(noteT); noteT = setTimeout(function () { if (noteEl) noteEl.classList.remove('on'); }, ms);
  }

  function drawQuilt(st, cv, w) {
    var dpr = Math.min(2, window.devicePixelRatio || 1), h = Math.round(w * 5.4 / 6.4);
    cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr);
    cv.style.width = w + 'px'; cv.style.height = h + 'px';
    if (window.STORY && STORY.quilt) STORY.quilt(cv, wonIds(st));
  }

  function refreshBar(st) {
    if (!coinsEl) return;
    coinsEl.textContent = '';
    if (window.CLOTH && CLOTH.url) { var im = mk('img'); im.alt = ''; im.src = CLOTH.url('button', 24); coinsEl.appendChild(im); }
    coinsEl.appendChild(document.createTextNode(String(st.coins || 0)));
  }

  // the world: the map drawn at its scale, stops as transparent buttons, the quilt on the map (laptop) or fixed at the right (phone)
  function buildMap(st, fresh) {
    if (!stage) return;
    stage.textContent = '';
    if (quilt) { quilt.remove(); quilt = null; }
    var W = wide(), S = JYMAP.size(W), s = W ? Math.max(innerWidth / S[0], innerHeight / S[1]) : innerWidth / S[0];
    var world = mk('div', 'jy-world');
    world.style.width = S[0] * s + 'px'; world.style.height = S[1] * s + 'px';
    if (W) { world.style.left = (innerWidth - S[0] * s) / 2 + 'px'; world.style.top = (innerHeight - S[1] * s) + 'px'; }
    stage.appendChild(world);
    var cv = mk('canvas'); world.appendChild(cv);
    mapCv = { cv: cv, W: W, w: S[0] * s };
    JYMAP.draw(cv, W, st, { w: mapCv.w, live: true, sew: fresh ? 0 : null });

    var nx = JYC.next(st), d = Math.max(44, 46 * s), nextSpot = null;
    JYMAP.spots(W).forEach(function (p) {
      var i = p.i, state = stateOf(st, i, nx), b = mk('button', 'jy-stop jy-' + state);
      b.type = 'button';
      b.setAttribute('aria-label', 'Stop ' + (i + 1) + ', ' + stopName(i) + (state === 'next' ? ', next' : ', ' + state));
      b.style.left = (p.x * s - d / 2) + 'px'; b.style.top = (p.y * s - d / 2) + 'px';
      b.style.width = d + 'px'; b.style.height = d + 'px';
      b.onclick = function () { tap(i, state); };
      world.appendChild(b);
      if (i === nx) nextSpot = p;
    });

    quilt = mk('button', 'jy-quilt'); quilt.type = 'button'; quilt.setAttribute('aria-label', 'Your quilt');
    var qc = mk('canvas'); quilt.appendChild(qc);
    if (W) {
      quilt.style.left = 1352 * s + 'px'; quilt.style.top = 122 * s + 'px'; quilt.style.width = 220 * s + 'px';
      world.appendChild(quilt);
      drawQuilt(st, qc, 220 * s);
    } else {
      root.appendChild(quilt);
      drawQuilt(st, qc, 92);
    }
    quilt.onclick = function () { openQuilt(); };
    if (!W && nextSpot) stage.scrollTop = nextSpot.y * s - (innerHeight - BAR) / 2;   // the next stop opens in the middle
  }

  function tap(i, state) {
    if (state === 'closed') { note('First win stop ' + i + ', or lose it twice.', 2500); return; }
    card(i);
  }

  // ---------- windows over the map
  function win(cls) {
    var w = mk('div', 'jy-win'), box = mk('div', 'jy-card ' + (cls || '')); w.setAttribute('role', 'dialog'); w.appendChild(box); root.appendChild(w); box.close = function () { w.remove(); }; return box;
  }
  function btn(txt, f, cls) { var b = mk('button', 'jy-btn' + (cls ? ' ' + cls : ''), txt); b.type = 'button'; b.onclick = f; return b; }
  function closeX(box, f) { var b = btn('', f || box.close, 'jy-x'); b.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 5l14 14M19 5L5 19"/></svg>'; b.setAttribute('aria-label', 'Close'); box.appendChild(b); }
  var STAR = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.2l2.9 6.3 6.9.8-5.1 4.7 1.4 6.8L12 17.4l-6.1 3.4 1.4-6.8L2.2 9.3l6.9-.8z"/></svg>';
  function goals(i, have, fresh) { // three lines: won, first goal, second goal
    var ul = mk('ul', 'jy-goals'); ['Win'].concat(JOURNEY.stops[i].goals.map(function (g) { return g.t; })).forEach(function (t, k) {
      var on = have >> k & 1, li = mk('li', on ? 'on' : ''); li.innerHTML = STAR; li.appendChild(mk('span', null, t)); if (fresh >> k & 1) li.appendChild(mk('b', 'jy-new', 'new')); ul.appendChild(li); });
    return ul;
  }
  function begin(i, opt) { // the scene the first time, then the game
    var st = prog(), go = function () { hide(); JY.play(i, opt); };
    if (st.seen >> i & 1) return go();
    st.seen |= 1 << i; JY.save(st); STORY.play(sid(i), 'before', go);
  }
  function card(i) {
    var st = prog(), S = JOURNEY.stops[i], C = JOURNEY.cast[S.rival], P = JYC.setup(st, i, {}), e = st.done[i], box = win('jy-stopcard'), top = mk('div', 'jy-top'), im = mk('img');
    closeX(box); im.src = CLOTH.url('doll:' + S.rival, 110); im.alt = ''; top.appendChild(im);
    var t = mk('div'); t.appendChild(mk('small', null, 'Stop ' + (i + 1) + (S.boss ? ', the champion here' : ''))); t.appendChild(mk('h2', null, S.name)); t.appendChild(mk('p', null, C.name + '. ' + C.plays)); top.appendChild(t); box.appendChild(top);
    var ru = mk('div', 'jy-rule'); if (S.rule) ru.appendChild(mk('small', null, 'Rule for both')); ru.appendChild(mk('p', null, S.text)); box.appendChild(ru);
    box.appendChild(goals(i, e ? e.s : 0, 0));
    var own = JOURNEY.tools.filter(function (x) { return st.own[x.id]; });
    if (own.length && !(S.rule && S.rule.tool)) {
      var tb = mk('button', 'jy-tool'), show = function () { var it = own.filter(function (x) { return x.id === st.tool; })[0]; tb.textContent = ''; if (it) { var p = mk('img'); p.src = CLOTH.url(it.art, 40); p.alt = ''; tb.appendChild(p); } var d = mk('span'); d.appendChild(mk('b', null, it ? it.name : 'No tool')); d.appendChild(mk('small', null, it ? it.text : 'Tap to take one along.')); tb.appendChild(d); };
      tb.type = 'button'; tb.onclick = function () { var k = own.map(function (x) { return x.id; }).indexOf(st.tool) + 1; st.tool = k < own.length ? own[k].id : null; JY.save(st); show(); }; show(); box.appendChild(tb);
    }
    var a = mk('div', 'jy-acts'); a.appendChild(btn('Play', function () { begin(i); }, 'go'));
    if (st.seen >> i & 1) a.appendChild(btn('Watch the scene', function () { STORY.play(sid(i), 'before', function () { }); }));
    box.appendChild(a); box.appendChild(mk('p', 'jy-dim', P.first ? C.nick ? C.nick + ' starts.' : C.name + ' starts.' : 'You start.'));
  }
  // the end of a stop, over the map. r = result of JYC.finish, sc = swStats of my quilt
  function end(i, r, sc, nick) {
    var walkedNew = r.first; map(walkedNew); var st = prog(), last = i === N - 1, box = win('jy-end'), nx = i + 1, leave = function (then) { box.close(); if (walkedNew) { walkedNew = false; sew(then); } else if (then) then(); }; closeX(box, function () { leave(); });
    box.appendChild(mk('h2', null, r.won ? sc.margin ? 'You win by ' + sc.margin : 'You win: a tie, and you were home first' : sc.margin ? nick + ' wins by ' + -sc.margin : 'A tie, and ' + nick + ' was home first')); box.appendChild(mk('p', null, 'You ' + sc.score + ', ' + nick + ' ' + (sc.score - sc.margin)));
    if (last && r.won) { var q = mk('canvas'); drawQuilt(st, q, Math.min(420, innerWidth - 110)); box.appendChild(q); box.appendChild(mk('p', null, JYC.count(st) === N ? 'The quilt is whole again.' : 'The way is walked. ' + (N - JYC.count(st)) + ' pieces still wait for you.')); }
    else {
      var w = mk('div', 'jy-piece' + (r.won ? ' won' : '')), px = 132, bl = STORY.block(sid(i), px); if (bl.style) bl.style.width = bl.style.height = px + 'px'; w.appendChild(bl);
      if (r.won) w.insertAdjacentHTML('beforeend', '<svg viewBox="0 0 140 140" aria-hidden="true"><rect x="3" y="3" width="134" height="134" rx="5" pathLength="100"/></svg>'); box.appendChild(w); if (!r.won) box.appendChild(mk('p', 'jy-dim', st.done[i].w >= 0 ? 'The piece is yours already.' : 'Not yet yours.'));
    }
    box.appendChild(goals(i, r.stars, r.fresh)); if (r.coins) box.appendChild(mk('p', 'jy-pay', '+' + r.coins + ' coins'));
    var a = mk('div', 'jy-acts'), a2 = mk('div', 'jy-acts');
    if (r.won) { if (!last) a.appendChild(btn('Next stop', function () { leave(function () { card(nx); }); }, 'go')); }
    else { a.appendChild(btn('Try again', function () { hide(); JY.play(i); }, 'go')); a2.appendChild(btn('Easier', function () { hide(); JY.play(i, { easier: true }); })); }
    a2.appendChild(btn('Map', function () { leave(); })); a2.appendChild(btn('Stall', stall));
    if (r.canGo && !last) { a2.insertBefore(btn('Go on', function () { leave(function () { card(nx); }); }), a2.firstChild); box.appendChild(mk('p', 'jy-dim', 'You can go on and come back for the piece.')); }
    if (a.firstChild) box.appendChild(a); box.appendChild(a2);
  }
  function sew(then) { // the new part of the way, once
    var t0 = performance.now(), dur = GX.animMs ? GX.animMs(1200) : 1200, st = prog(), m = mapCv, nx = JYMAP.spots(m.W)[Math.min(N - 1, JYC.next(st) < 0 ? N - 1 : JYC.next(st))];
    if (!m.W) stage.scrollTo({ top: nx.y * m.w / JYMAP.size(false)[0] - innerHeight / 2 + BAR / 2, behavior: dur ? 'smooth' : 'auto' });
    (function step() { if (!root || mapCv !== m) return; var k = dur ? Math.min(1, (performance.now() - t0) / dur) : 1; JYMAP.draw(m.cv, m.W, st, { w: m.w, live: true, sew: k < 1 ? k : null }); if (k < 1) requestAnimationFrame(step); else if (then) then(); })();
  }

  // the quilt window: the quilt large, its pieces and stars, and the level for the whole journey
  function openQuilt() {
    if (!root) return;
    var st = prog(), box = win(); closeX(box);
    var big = mk('canvas');
    drawQuilt(st, big, wide() ? 480 : innerWidth - 90);
    box.appendChild(big);
    box.appendChild(mk('p', null, JYC.count(st) + ' of ' + N + ' pieces won. ' + JYC.stars(st) + ' of ' + (N * 3) + ' stars.'));
    var seg = mk('div', 'jy-seg');
    ['Easy', 'Medium', 'Hard'].forEach(function (name, k) {
      var b = mk('button', 'jy-btn', name); b.type = 'button'; b.setAttribute('aria-pressed', String(st.lvl === k));
      b.onclick = function () {
        st.lvl = k; JY.save(st);
        Array.prototype.forEach.call(seg.children, function (c, j) { c.setAttribute('aria-pressed', String(j === k)); });
      };
      seg.appendChild(b);
    });
    box.appendChild(mk('p', null, 'How well do the others play?')); box.appendChild(seg);
  }

  function hide() {
    if (root) root.remove();
    root = mapCv = null; bar = stage = quilt = coinsEl = stallBtn = noteEl = null;
    clearTimeout(noteT);
    if (onKey) window.removeEventListener('keydown', onKey);
    if (onResize) window.removeEventListener('resize', onResize);
    onKey = onResize = null;
  }

  function back() { hide(); showStart(); }

  // the journey map as a screen over the page
  function stall() { JYSTALL.open(prog(), function (s) { JY.save(s); refreshBar(s); }); }
  function map(fresh) {
    if (root) return;
    cssOnce();
    var st = prog();
    root = mk('div', 'jy-map'); root.id = 'jymap';
    root.setAttribute('role', 'dialog'); root.setAttribute('aria-label', 'Journey map');
    if (wide()) root.classList.add('wide');

    bar = mk('div', 'jy-bar');
    var backBtn = mk('button', 'jy-btn', 'Back'); backBtn.type = 'button'; backBtn.onclick = back;
    var nm = mk('span', 'jy-name', JOURNEY.title || 'Journey');
    coinsEl = mk('span', 'jy-coins');
    stallBtn = mk('button', 'jy-btn', 'Stall'); stallBtn.type = 'button';
    stallBtn.onclick = stall;
    bar.appendChild(backBtn); bar.appendChild(nm); bar.appendChild(coinsEl); bar.appendChild(stallBtn);
    root.appendChild(bar);

    stage = mk('div', 'jy-stage');
    root.appendChild(stage);
    noteEl = mk('div', 'jy-note'); noteEl.setAttribute('role', 'status');
    root.appendChild(noteEl);
    document.body.appendChild(root);

    refreshBar(st);
    buildMap(st, fresh);
    if (oldCount > 0) { note('Your old story counts: ' + oldCount + ' stops are done.', 4000); oldCount = 0; }

    onKey = function (e) { if (e.key !== 'Escape' || document.getElementById('jystall')) return; var w = root.querySelector('.jy-win'); if (w) w.querySelector('.jy-x').click(); else back(); };
    window.addEventListener('keydown', onKey);
    onResize = function () {
      if (!root) return;
      root.classList.toggle('wide', wide());
      var cur = prog(); refreshBar(cur); buildMap(cur);
    };
    window.addEventListener('resize', onResize);
  }

  // the title's line under Journey: the first time the question, later the next stop
  function titleLine() {
    var st = prog(), k = JYC.next(st);
    if (k < 0) return 'The quilt is whole again';
    if (!JYC.count(st)) return JOURNEY.title + ' ' + N + ' games';
    return 'Stop ' + (k + 1) + ' of ' + N + ': ' + stopName(k);
  }

  return { map: map, card: card, end: end, sid: sid, quilt: openQuilt, titleLine: titleLine, prog: prog, hide: hide };
})();
