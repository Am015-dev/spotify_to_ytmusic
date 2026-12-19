/* GX dev bug notes (dev builds only). Open a game with ?dev=1 (or a ?scn= id ending in "-devreport").
   F1 or the small "Bug" button: the current frame is frozen FIRST (DOM clone -> SVG foreignObject -> canvas PNG, no libraries),
   then a note box opens. Add queues {shot, note, state, build md5, viewport, URL, scn}; the game keeps running.
   The counter opens the queue (review / delete); Send posts the whole batch to /__report (scripts/devserve.py).
   If that fails (static hosting): Share (iPhone share sheet with the PNGs) or Download PNGs + copy the text to the clipboard.
   Game state: window.__devState() (generic) merges window.GXDEV_GAME() when a game defines it.
   Without ?dev=1 this file returns at the first line: no listener, no button, no dialog. */
(function () {
  var q = new URLSearchParams(location.search);
  if (q.get('dev') !== '1' && !/-devreport$/.test(q.get('scn') || '')) return;
  var BUILD = '__GX_BUILD_MD5__', queue = [], cache = {}, D = document, box = null, list = null, btn = null, cnt = null;
  var SKIP = '[data-gxdev]';

  window.__devState = function () {
    var s = { url: location.href, scn: q.get('scn') || null, build: BUILD, t: new Date().toISOString(),
      viewport: { w: innerWidth, h: innerHeight, dpr: devicePixelRatio || 1, orient: innerWidth > innerHeight ? 'landscape' : 'portrait' }, ua: navigator.userAgent };
    try { if (window.GXDEV_GAME) s.game = window.GXDEV_GAME(); } catch (e) { s.gameError = String(e && e.message); }
    return s;
  };

  /* ---------- capture: freeze synchronously, render later ---------- */
  function freeze() {
    var live = D.documentElement, c = live.cloneNode(true);
    var lc = live.querySelectorAll('canvas'), cc = c.querySelectorAll('canvas');
    for (var i = 0; i < lc.length; i++) { try { var im = D.createElement('img'); im.src = lc[i].toDataURL(); im.style.cssText = lc[i].style.cssText; im.className = lc[i].className;
      im.width = lc[i].clientWidth || lc[i].width; im.height = lc[i].clientHeight || lc[i].height; cc[i].parentNode.replaceChild(im, cc[i]); } catch (e) { } }
    var li = live.querySelectorAll('input,textarea,select'), ci = c.querySelectorAll('input,textarea,select');
    for (i = 0; i < li.length; i++) { if (li[i].tagName === 'TEXTAREA') ci[i].textContent = li[i].value; else if (li[i].tagName === 'SELECT') { if (ci[i].options[li[i].selectedIndex]) ci[i].options[li[i].selectedIndex].setAttribute('selected', ''); }
      else { ci[i].setAttribute('value', li[i].value); if (li[i].checked) ci[i].setAttribute('checked', ''); } }
    [].forEach.call(c.querySelectorAll('script,noscript,' + SKIP), function (e) { e.parentNode.removeChild(e); });
    var scrolled = [];   // keep scrolled panels where they were
    [].forEach.call(live.querySelectorAll('*'), function (e) { if (e.scrollTop || e.scrollLeft) scrolled.push(e); });
    scrolled.forEach(function (e) { var p = pathOf(e), t = byPath(c, p); if (t) { t.setAttribute('data-gxdev-st', e.scrollTop); t.setAttribute('data-gxdev-sl', e.scrollLeft); } });
    return { el: c, w: innerWidth, h: innerHeight, sx: scrollX, sy: scrollY, state: window.__devState() };
  }
  function pathOf(e) { var p = []; while (e && e !== D.documentElement) { var i = 0, s = e; while ((s = s.previousElementSibling)) i++; p.unshift(i); e = e.parentElement; } return p; }
  function byPath(root, p) { var e = root; for (var i = 0; i < p.length && e; i++) e = e.children[p[i]]; return e; }

  function toData(u) {
    if (cache[u]) return cache[u];
    return (cache[u] = fetch(u).then(function (r) { if (!r.ok) throw 0; return r.blob(); }).then(function (b) {
      return new Promise(function (res) { var f = new FileReader(); f.onload = function () { res(f.result); }; f.onerror = function () { res(''); }; f.readAsDataURL(b); }); }).catch(function () { return ''; }));
  }
  var URLRE = /url\(\s*(['"]?)([^'")]+)\1\s*\)/g;
  function inlineCss(txt) {
    var us = [], m; URLRE.lastIndex = 0;
    while ((m = URLRE.exec(txt))) if (!/^(data:|#)/.test(m[2])) us.push(m[2]);
    return Promise.all(us.map(function (u) { return toData(new URL(u, location.href).href); })).then(function (ds) {
      var k = 0; return txt.replace(URLRE, function (all, qq, u) { if (/^(data:|#)/.test(u)) return all; var d = ds[k++]; return d ? 'url("' + d + '")' : 'none'; }); });
  }
  function render(f) {
    var c = f.el, jobs = [];
    [].forEach.call(c.querySelectorAll('style'), function (s) { jobs.push(inlineCss(s.textContent).then(function (t) { s.textContent = t; })); });
    [].forEach.call(c.querySelectorAll('[style*="url("]'), function (e) { jobs.push(inlineCss(e.getAttribute('style')).then(function (t) { e.setAttribute('style', t); })); });
    [].forEach.call(c.querySelectorAll('img[src]'), function (e) { var s = e.getAttribute('src'); e.removeAttribute('srcset'); e.removeAttribute('loading');
      if (!/^data:/.test(s)) jobs.push(toData(e.src || new URL(s, location.href).href).then(function (d) { e.setAttribute('src', d || 'data:,'); })); });
    [].forEach.call(c.querySelectorAll('image'), function (e) { var s = e.getAttribute('href') || e.getAttribute('xlink:href'); if (s && !/^data:|^#/.test(s)) jobs.push(toData(new URL(s, location.href).href).then(function (d) { e.setAttribute('href', d); e.removeAttribute('xlink:href'); })); });
    [].forEach.call(c.querySelectorAll('link'), function (e) { e.parentNode.removeChild(e); });
    return Promise.all(jobs).then(function () {
      var head = c.querySelector('head'), st = D.createElement('style');   // scrolled panels: shift their content (no scroll in an SVG image)
      st.textContent = 'html{width:' + f.w + 'px;height:' + f.h + 'px;overflow:hidden}';
      head && head.appendChild(st);
      [].forEach.call(c.querySelectorAll('[data-gxdev-st]'), function (e) { var y = +e.getAttribute('data-gxdev-st'), x = +e.getAttribute('data-gxdev-sl'), first = e.firstElementChild;
        if (first) first.style.transform = 'translate(' + (-x) + 'px,' + (-y) + 'px)'; });
      if (f.sy || f.sx) { var b = c.querySelector('body'); if (b) b.style.transform = 'translate(' + (-f.sx) + 'px,' + (-f.sy) + 'px)'; }
      var xml = new XMLSerializer().serializeToString(c);
      var svg = '<svg xmlns="http://www.w3.org/2000/svg" width="' + f.w + '" height="' + f.h + '" viewBox="0 0 ' + f.w + ' ' + f.h + '"><foreignObject x="0" y="0" width="100%" height="100%">' + xml + '</foreignObject></svg>';
      var url = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
      return new Promise(function (res) {
        var im = new Image();
        im.onload = function () {
          var k = Math.min(2, devicePixelRatio || 1), cv = D.createElement('canvas'); cv.width = Math.round(f.w * k); cv.height = Math.round(f.h * k);
          var x = cv.getContext('2d'); x.fillStyle = getComputedStyle(D.body).backgroundColor || '#fff'; x.fillRect(0, 0, cv.width, cv.height); x.scale(k, k);
          var n = 0, bg = x.fillStyle;
          (function draw() {   // WebKit decodes the images inside a foreignObject late: redraw a few times, keep the last
            try { x.fillStyle = bg; x.fillRect(0, 0, f.w, f.h); x.drawImage(im, 0, 0, f.w, f.h); if (++n < 4) return setTimeout(draw, 200); res({ png: cv.toDataURL('image/png') }); }
            catch (e) { res({ svg: url }); }   // tainted canvas: keep the SVG itself
          })();
        };
        im.onerror = function () { res({ svg: url, err: 'svg image failed to load' }); };
        im.src = url;
      });
    });
  }

  /* ---------- UI (excluded from every shot by data-gxdev) ---------- */
  var css = D.createElement('style'); css.setAttribute('data-gxdev', '');
  css.textContent = [
    '.gxdev-btn{position:fixed;left:0;top:calc(50% - 46px);z-index:2147483000;width:40px;height:44px;padding:0;border-radius:0 10px 10px 0;border:1px solid #fff6;border-left:0;background:#1d1d24d9;color:#fff;font:600 13px/1 system-ui,sans-serif;cursor:pointer;opacity:.7}',
    '.gxdev-btn:hover,.gxdev-btn:focus-visible{opacity:1}.gxdev-cnt{top:calc(50% + 2px);background:#b8402de6;opacity:.9}.gxdev-btn[hidden]{display:none}',
    '.gxdev-box{position:fixed;left:50%;top:50%;transform:translate(-50%,-50%);z-index:2147483001;width:min(420px,calc(100vw - 32px));max-height:calc(100dvh - 32px);overflow:auto;box-sizing:border-box;padding:16px;border-radius:12px;background:#fbfaf7;color:#1d1d24;box-shadow:0 12px 40px #0008;font:14px/1.4 system-ui,sans-serif}',
    '.gxdev-box h3{margin:0 0 8px;font-size:16px}.gxdev-box textarea{width:100%;box-sizing:border-box;min-height:84px;padding:8px;border:1px solid #8a8580;border-radius:8px;font:16px/1.35 system-ui,sans-serif;color:#1d1d24;background:#fff;resize:vertical}',
    '.gxdev-row{display:flex;gap:8px;justify-content:flex-end;margin-top:12px;flex-wrap:wrap}.gxdev-row button{min-height:40px;padding:0 16px;border-radius:8px;border:1px solid #1d1d24;background:#fff;color:#1d1d24;font:600 14px system-ui,sans-serif;cursor:pointer}',
    '.gxdev-row .gxdev-pri{background:#1d1d24;color:#fff}.gxdev-thumb{width:100%;max-height:120px;object-fit:contain;border-radius:6px;background:#ddd;display:block;margin-bottom:8px}',
    '.gxdev-item{display:flex;gap:10px;align-items:flex-start;padding:8px 0;border-top:1px solid #0002}.gxdev-item img{width:96px;height:60px;object-fit:cover;border-radius:4px;background:#ddd;flex:none}.gxdev-item p{flex:1;margin:0;font-size:14px;word-break:break-word}',
    '.gxdev-item button{flex:none;width:36px;height:36px;border-radius:18px;border:1px solid #8a8580;background:#fff;font:600 16px system-ui;cursor:pointer;color:#1d1d24}.gxdev-msg{margin:8px 0 0;font-size:13px;color:#5a2a1a}',
    '.gxdev-toast{position:fixed;left:50%;bottom:56px;transform:translateX(-50%);z-index:2147483002;padding:8px 14px;border-radius:8px;background:#1d1d24;color:#fff;font:14px system-ui,sans-serif;pointer-events:none}'
  ].join('\n');
  function el(tag, cls, txt) { var e = D.createElement(tag); e.setAttribute('data-gx-skip', ''); if (cls) e.className = cls; if (txt != null) e.textContent = txt; e.setAttribute('data-gxdev', ''); return e; }
  function toast(t) { var e = el('div', 'gxdev-toast', t); D.body.appendChild(e); setTimeout(function () { e.remove(); }, 2200); }
  function count() { cnt.textContent = queue.length; cnt.hidden = !queue.length; cnt.setAttribute('aria-label', queue.length + ' bug notes queued. Review and send'); }
  function stopKeys(e) { e.stopPropagation(); }
  function modal(node) { ['keydown', 'keyup', 'keypress', 'pointerdown', 'touchstart', 'click', 'wheel'].forEach(function (k) { node.addEventListener(k, stopKeys); }); D.body.appendChild(node); }
  function closeAll() { if (box) { box.remove(); box = null; } if (list) { list.remove(); list = null; } }

  var NOSHOT = { svg: 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="8" height="8"/>'), err: 'screenshot failed or timed out' };
  function safe(p) { return new Promise(function (res) { var t = setTimeout(function () { res(NOSHOT); }, 12000); p.then(function (v) { clearTimeout(t); res(v); }, function () { clearTimeout(t); res(NOSHOT); }); }); }
  var pending = null;   // the frame frozen at F1 / Bug tap, rendering in the background
  function startNote() {
    if (box) return;
    closeAll();
    var f = freeze(); f.shot = safe(render(f));   // frozen before the box exists
    box = el('div', 'gxdev-box'); box.setAttribute('role', 'dialog'); box.setAttribute('aria-label', 'Bug note');
    var h = el('h3', '', 'Bug note #' + (queue.length + 1)), ta = el('textarea'), row = el('div', 'gxdev-row'), add = el('button', '', 'Add'), sendNow = el('button', 'gxdev-pri', 'Add + Send'), cancel = el('button', '', 'Cancel');
    ta.placeholder = 'What is wrong here?'; ta.setAttribute('aria-label', 'Note');
    row.appendChild(cancel); row.appendChild(add); row.appendChild(sendNow); box.appendChild(h); box.appendChild(ta); box.appendChild(row); modal(box);
    setTimeout(function () { ta.focus(); }, 30);
    cancel.onclick = closeAll;
    add.onclick = function () { var it = { note: ta.value.trim() || '(no text)', state: f.state, shot: null }; queue.push(it); count(); closeAll();
      f.shot.then(function (s) { it.shot = s; }); toast('Note ' + queue.length + ' queued'); };
    sendNow.onclick = function () { add.onclick(); setTimeout(function () { openList(); var b = list && list.querySelector('.gxdev-pri'); if (b) b.click(); }, 0); };
    box.addEventListener('keydown', function (e) { if (e.key === 'Escape') { e.preventDefault(); closeAll(); } else if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) { e.preventDefault(); sendNow.onclick(); } });
  }
  function openList() {
    closeAll();
    list = el('div', 'gxdev-box'); list.setAttribute('role', 'dialog'); list.setAttribute('aria-label', 'Queued bug notes');
    list.appendChild(el('h3', '', queue.length + ' bug note' + (queue.length === 1 ? '' : 's') + ' queued'));
    queue.forEach(function (it, i) {
      var r = el('div', 'gxdev-item'), im = el('img'), p = el('p', '', (i + 1) + '. ' + it.note), del = el('button', '', '\u00d7');
      im.alt = ''; if (it.shot) im.src = it.shot.png || it.shot.svg; del.setAttribute('aria-label', 'Delete note ' + (i + 1));
      del.onclick = function () { queue.splice(i, 1); count(); openList(); };
      r.appendChild(im); r.appendChild(p); r.appendChild(del); list.appendChild(r);
    });
    var msg = el('p', 'gxdev-msg', ''), row = el('div', 'gxdev-row'), close = el('button', '', 'Close'), more = el('button', '', 'New note'), send = el('button', 'gxdev-pri', 'Send all');
    row.appendChild(close); row.appendChild(more); if (queue.length) row.appendChild(send); list.appendChild(row); list.appendChild(msg); modal(list);
    close.onclick = closeAll; more.onclick = function () { closeAll(); startNote(); };
    send.onclick = function () { send.disabled = true; msg.textContent = 'Sending...';
      batch().then(function (b) { return post(b).then(function (r) { queue.length = 0; count(); closeAll(); toast('Sent ' + b.items.length + ' notes to the session' + (r && r.dir ? ': ' + r.dir : '')); })
        .catch(function (e) { send.disabled = false; offerFallback(b, row, msg, send, e); }); }); };
    list.addEventListener('keydown', function (e) { if (e.key === 'Escape') { e.preventDefault(); closeAll(); } });
  }
  function batch() {
    return Promise.all(queue.map(function (it) { return it.shot ? it.shot : new Promise(function (res) { var t = setInterval(function () { if (it.shot) { clearInterval(t); res(it.shot); } }, 50); }); })).then(function () {
      return { build: BUILD, sent: new Date().toISOString(), page: location.pathname, items: queue.map(function (it, i) { return { n: i + 1, note: it.note, png: it.shot.png || null, svg: it.shot.png ? null : it.shot.svg, state: it.state }; }) };
    });
  }
  function shrink(u) {   // png data URL -> small jpeg, so a GET-chunk upload stays short
    return new Promise(function (res) { if (!u || !/^data:image\/png/.test(u)) return res(u);
      var im = new Image(); im.onload = function () { var k = Math.min(1, 720 / im.width), cv = D.createElement('canvas'); cv.width = Math.round(im.width * k); cv.height = Math.round(im.height * k);
        cv.getContext('2d').drawImage(im, 0, 0, cv.width, cv.height); res(cv.toDataURL('image/jpeg', 0.5)); }; im.onerror = function () { res(null); }; im.src = u; });
  }
  /* Endpoint candidates, tried in order (first that answers wins): works top-level, in the shelf iframe and behind a path-prefix proxy.
     All are resolved against the page URL, so a prefix like /p/8780/ is kept. */
  var EPS = ['../__report/chunk', './__report/chunk', '__report/chunk'];
  function why(e, url) { var m = e && e.message ? e.message : String(e); return (/^HTTP/.test(m) ? m : (e && e.name || 'Error') + ': ' + m) + ' ' + new URL(url, location.href).pathname; }
  function get(url) { return fetch(url, { cache: 'no-store' }).then(function (r) { if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); }); }
  var epBase = null;   // the endpoint that answered
  function findBase() {   // resolves the working endpoint (ping), else rejects with every failure's text
    if (epBase) return Promise.resolve(epBase);
    var errs = [];
    return EPS.reduce(function (p, ep) { return p.catch(function () { var u = new URL(ep, location.href).href;
      return get(u + '?ping=1').then(function () { return (epBase = u); }, function (e) { errs.push(why(e, u)); throw 0; }); }); }, Promise.reject()).catch(function () { throw new Error(errs.join(' ; ')); });
  }
  function postChunks(b) {   // small GETs: some preview proxies drop POST bodies
    return Promise.all(b.items.map(function (it) { return shrink(it.png).then(function (j) { return Object.assign({}, it, { png: j, svg: null }); }); })).then(function (items) {
      var txt = JSON.stringify(Object.assign({}, b, { items: items })), enc = btoa(unescape(encodeURIComponent(txt))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''),
        id = Date.now().toString(36), N = 1800, n = Math.ceil(enc.length / N), i = 0, last = null;
      return findBase().then(function (base) {
        function one(k) { var u = base + '?id=' + id + '&i=' + k + '&n=' + n + '&d=' + enc.slice(k * N, (k + 1) * N); return get(u).catch(function (e) { throw new Error(why(e, base)); }); }
        function next() { if (i >= n) return Promise.resolve(last);   // 6 requests in flight; the reply to the last one carries the saved dir
          var ks = []; while (ks.length < 6 && i < n) ks.push(i++);
          return Promise.all(ks.map(one)).then(function (rs) { rs.forEach(function (j) { if (j && j.dir) last = j; }); return next(); }); }
        return next(); }); });
  }
  function post(b) {
    return postChunks(b).then(function (r) { if (!r || !r.dir) throw new Error('server replied but saved nothing (' + JSON.stringify(r) + ')'); return r; });
  }
  function selfTest() {   // dev-mode ping on load: the Bug button turns red with the reason if the report endpoint is unreachable
    findBase().then(function () { btn.title = 'Bug note (F1). Report endpoint OK: ' + new URL(epBase).pathname; },
      function (e) { btn.style.background = '#c0151b'; btn.style.opacity = '1'; btn.title = 'Report endpoint unreachable: ' + e.message; btn.setAttribute('data-gxdev-bad', e.message); });
  }
  function textBundle(b) {
    return b.items.map(function (it) { var s = it.state, g = s.game || {};
      return '#' + it.n + ' ' + it.note + '\n  shot: bug-' + it.n + (it.png ? '.png' : '.svg') + '\n  ' + s.url + '\n  scn=' + s.scn + ' viewport=' + s.viewport.w + 'x' + s.viewport.h + ' ' + s.viewport.orient + ' build=' + s.build +
        '\n  state: ' + JSON.stringify(g.summary || g).slice(0, 600); }).join('\n\n');
  }
  function files(b) {
    return b.items.map(function (it) { var d = it.png || it.svg, isPng = !!it.png, raw = isPng ? atob(d.split(',')[1]) : decodeURIComponent(d.split(',')[1]);
      var a = new Uint8Array(raw.length); if (isPng) for (var i = 0; i < raw.length; i++) a[i] = raw.charCodeAt(i); else a = raw;
      return new File([a], 'bug-' + it.n + (isPng ? '.png' : '.svg'), { type: isPng ? 'image/png' : 'image/svg+xml' }); });
  }
  function offerFallback(b, row, msg, send, err) {
    var txt = textBundle(b), fs = files(b).concat([new File([txt + '\n\n' + JSON.stringify(b.items.map(function (i) { return i.state; }))], 'bug-notes.txt', { type: 'text/plain' })]);
    var canShare = navigator.canShare && navigator.share && navigator.canShare({ files: fs });
    msg.textContent = 'Send failed: ' + (err && err.message ? err.message : err) + '. ' + (canShare ? 'Share the notes instead.' : 'Download the shots; the notes go to the clipboard.');
    send.textContent = canShare ? 'Share' : 'Download';
    var inb = el('button', '', 'Open inbox'); inb.type = 'button';   // permanent fallback: copy the notes, open the bug inbox page, paste there
    inb.onclick = function () { var done = function () { window.open('https://claude.ai/artifact/ELrVRcqWunX4DMFGFbMDq5', '_blank'); msg.textContent = 'Notes copied. Paste them into the inbox page that just opened.'; };
      (navigator.clipboard && navigator.clipboard.writeText ? navigator.clipboard.writeText(txt) : Promise.reject()).then(done, done); };
    row.appendChild(inb);
    send.onclick = function () {
      if (canShare) { navigator.share({ files: fs, title: 'Bug notes', text: txt }).then(function () { queue.length = 0; count(); closeAll(); toast('Shared'); }).catch(function (e) { msg.textContent = 'Share cancelled: ' + (e && e.name); }); return; }
      fs.forEach(function (f, i) { setTimeout(function () { var a = D.createElement('a'); a.href = URL.createObjectURL(f); a.download = f.name; D.body.appendChild(a); a.click(); a.remove(); }, i * 250); });
      var done = function (ok) { window.__gxdevFallback = { files: fs.map(function (f) { return f.name; }), clip: ok }; queue.length = 0; count(); closeAll(); toast(ok ? 'Downloaded; notes copied' : 'Downloaded (copy failed)'); };
      (navigator.clipboard && navigator.clipboard.writeText ? navigator.clipboard.writeText(txt) : Promise.reject()).then(function () { done(true); }, function () { done(false); });
    };
  }

  function boot() {
    D.head.appendChild(css);
    btn = el('button', 'gxdev-btn', 'Bug'); btn.type = 'button'; btn.setAttribute('aria-label', 'Add a bug note (F1)');
    cnt = el('button', 'gxdev-btn gxdev-cnt'); cnt.type = 'button'; count();
    btn.onclick = function (e) { e.stopPropagation(); if (box) return closeAll(); startNote(); };
    cnt.onclick = function (e) { e.stopPropagation(); if (list) return closeAll(); openList(); };
    [btn, cnt].forEach(function (b) { b.addEventListener('pointerdown', function (e) { e.stopPropagation(); }); });
    D.body.appendChild(btn); D.body.appendChild(cnt);
    window.addEventListener('keydown', function (e) { if (e.key === 'F1') { e.preventDefault(); e.stopPropagation(); if (!box) startNote(); } }, true);
    selfTest();
    window.GXDEV = { queue: queue, note: startNote, list: openList, freeze: freeze, render: render };
  }
  if (D.body) boot(); else D.addEventListener('DOMContentLoaded', boot);
})();
