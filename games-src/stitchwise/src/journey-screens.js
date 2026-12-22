// ---------- Stitchwise journey screens (window.JYS): the journey map as a screen, the progress save, the title's Journey button. ES5, loaded after journey-ui.js ----------
// Uses window.JOURNEY, JYC (journey-core.js), JY (journey-ui.js), JYMAP (journey-map.js), STORY (journey-story.js), CLOTH, JYSTALL (when it exists), showStart (ui3.js).
var JYS = (function () {
  'use strict';
  var KEY = 'sw_journey', OLD = 'gns-campaign-stitchwise', BAR = 52, N = 30;
  var root = null, bar = null, stage = null, quilt = null, coinsEl = null, stallBtn = null, noteEl = null;
  var noteT = 0, oldCount = 0, onKey = null, onResize = null, cssDone = false;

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
    if (stallBtn) stallBtn.hidden = !window.JYSTALL;
  }

  // the world: the map drawn at its scale, stops as transparent buttons, the quilt on the map (laptop) or fixed at the right (phone)
  function buildMap(st) {
    if (!stage) return;
    stage.textContent = '';
    if (quilt) { quilt.remove(); quilt = null; }
    var W = wide(), S = JYMAP.size(W), s = W ? Math.max(innerWidth / S[0], innerHeight / S[1]) : innerWidth / S[0];
    var world = mk('div', 'jy-world');
    world.style.width = S[0] * s + 'px'; world.style.height = S[1] * s + 'px';
    if (W) { world.style.left = (innerWidth - S[0] * s) / 2 + 'px'; world.style.top = (innerHeight - S[1] * s) + 'px'; }
    stage.appendChild(world);
    var cv = mk('canvas'); world.appendChild(cv);
    JYMAP.draw(cv, W, st, { w: S[0] * s, live: true, sew: null });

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

  // a stop: for now the stop is played at once (step 7 adds its card)
  function card(i) {
    hide();
    if (!JY.play(i)) showStart();
  }

  // the quilt window: the quilt large, its pieces and stars, and the level for the whole journey
  function openQuilt() {
    if (!root) return;
    var st = prog(), win = mk('div', 'jy-win'), box = mk('div', 'jy-card');
    var big = mk('canvas');
    drawQuilt(st, big, Math.min(340, innerWidth - 80));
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
    box.appendChild(seg);
    var close = mk('button', 'jy-btn', 'Close'); close.type = 'button';
    close.onclick = function () { win.remove(); };
    box.appendChild(close);
    win.appendChild(box);
    root.appendChild(win);
  }

  function hide() {
    if (root) root.remove();
    root = null; bar = stage = quilt = coinsEl = stallBtn = noteEl = null;
    clearTimeout(noteT);
    if (onKey) window.removeEventListener('keydown', onKey);
    if (onResize) window.removeEventListener('resize', onResize);
    onKey = onResize = null;
  }

  function back() { hide(); showStart(); }

  // the journey map as a screen over the page
  function map() {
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
    stallBtn.onclick = function () {
      if (!window.JYSTALL) return;
      var cur = prog();
      JYSTALL.open(cur, function (s) { JY.save(s); refreshBar(s); });
    };
    bar.appendChild(backBtn); bar.appendChild(nm); bar.appendChild(coinsEl); bar.appendChild(stallBtn);
    root.appendChild(bar);

    stage = mk('div', 'jy-stage');
    root.appendChild(stage);
    noteEl = mk('div', 'jy-note'); noteEl.setAttribute('role', 'status');
    root.appendChild(noteEl);
    document.body.appendChild(root);

    refreshBar(st);
    buildMap(st);
    if (oldCount > 0) { note('Your old story counts: ' + oldCount + ' stops are done.', 4000); oldCount = 0; }

    onKey = function (e) { if (e.key === 'Escape') back(); };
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

  return { map: map, card: card, quilt: openQuilt, titleLine: titleLine, prog: prog, hide: hide };
})();
