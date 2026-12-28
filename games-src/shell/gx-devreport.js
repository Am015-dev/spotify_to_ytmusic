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
  var SKIP = '[data-gxdev]', starting = false, nextFrame = window.requestAnimationFrame.bind(window);

  window.__devState = function () {
    var s = { url: location.href, scn: q.get('scn') || null, build: BUILD, t: new Date().toISOString(),
      viewport: { w: innerWidth, h: innerHeight, dpr: devicePixelRatio || 1, orient: innerWidth > innerHeight ? 'landscape' : 'portrait' }, ua: navigator.userAgent };
    try { if (window.GXDEV_GAME) s.game = window.GXDEV_GAME(); } catch (e) { s.gameError = String(e && e.message); }
    return s;
  };

  /* ---------- capture: freeze synchronously, render later ----------
     Safari draws canvases, blur and shadows wrongly (or not at all) inside an SVG page copy. So three layers: (1) the page copy
     with canvas/img/video hidden, (2) those pictures drawn straight onto the output, (3) a second page copy with only what
     is painted ABOVE them. */
  var BLANK = 'data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7';
  var WEBKIT = /AppleWebKit/.test(navigator.userAgent) && !/Chrome\/|Chromium|Edg\//.test(navigator.userAgent);
  var all = function (root) { return [].slice.call(root.querySelectorAll('*')); };

  function seen(e) {   // rect and opacity of a picture element that is really on screen, else null
    var r = e.getBoundingClientRect(), cs = getComputedStyle(e);
    if (cs.visibility !== 'visible' || r.width < 1 || r.height < 1 || r.right <= 0 || r.bottom <= 0 || r.left >= innerWidth || r.top >= innerHeight) return null;
    var op = 1, clip = [0, 0, innerWidth, innerHeight], turned = false;
    for (var a = e; a && a.nodeType === 1; a = a.parentElement) {
      var s = getComputedStyle(a), m = /^matrix\(([^)]+)\)/.exec(s.transform); op *= +s.opacity;
      if (/matrix3d/.test(s.transform) || (m && Math.abs(+m[1].split(',')[1]) > 0.01) || (s.rotate && s.rotate !== 'none')) turned = true;
      if (a !== e && a !== D.body && a !== D.documentElement && s.overflow !== 'visible') { var q = a.getBoundingClientRect();
        clip = [Math.max(clip[0], q.left), Math.max(clip[1], q.top), Math.min(clip[2], q.right), Math.min(clip[3], q.bottom)]; }
    }
    return op > 0.01 && clip[2] > clip[0] && clip[3] > clip[1] ? { r: r, cs: cs, op: op, clip: clip, turned: turned } : null;
  }
  function pos(v, free) { return /%$/.test(v) ? free * parseFloat(v) / 100 : parseFloat(v) || 0; }
  function snap(e, v) {   // copy the pixels NOW (same frame) and remember where they sit
    var iw = e.videoWidth || e.naturalWidth || e.width, ih = e.videoHeight || e.naturalHeight || e.height;
    if (!iw || !ih) return null;
    var cs = v.cs, px = function (k) { return parseFloat(cs[k]) || 0; };
    var bx = v.r.left + px('borderLeftWidth') + px('paddingLeft'), by = v.r.top + px('borderTopWidth') + px('paddingTop');
    var bw = v.r.width - px('borderLeftWidth') - px('paddingLeft') - px('borderRightWidth') - px('paddingRight');
    var bh = v.r.height - px('borderTopWidth') - px('paddingTop') - px('borderBottomWidth') - px('paddingBottom');
    var fit = cs.objectFit, sc = Math.min(bw / iw, bh / ih), dw = bw, dh = bh;
    if (fit === 'cover') sc = Math.max(bw / iw, bh / ih); else if (fit === 'none') sc = 1; else if (fit === 'scale-down') sc = Math.min(1, sc);
    if (fit !== 'fill' && fit) { dw = iw * sc; dh = ih * sc; }
    var at = (cs.objectPosition || '50% 50%').split(' ');
    try {
      var c = D.createElement('canvas'), k = Math.min(1, 1600 / Math.max(iw, ih)); c.width = Math.max(1, Math.round(iw * k)); c.height = Math.max(1, Math.round(ih * k));
      var x = c.getContext('2d'); x.drawImage(e, 0, 0, c.width, c.height); x.getImageData(0, 0, 1, 1);   // throws on a cross-origin picture
      return { pic: c, x: bx + pos(at[0], bw - dw), y: by + pos(at[1] || '50%', bh - dh), w: dw, h: dh, op: v.op, bg: cs.backgroundColor, box: [bx, by, bw, bh], clip: v.clip };
    } catch (err) { return null; }
  }
  function stacking(media) {   // hit test a grid: which pictures lie under which, and which other elements are painted above them
    var st = D.createElement('style'); st.setAttribute('data-gxdev', ''); st.textContent = '*{pointer-events:auto!important}'; D.head.appendChild(st);
    var els = media.map(function (m) { return m.el; }), above = new Set();
    media.forEach(function (m) {
      var r = m.el.getBoundingClientRect(), under = new Set();
      for (var i = 0; i < 9; i++) for (var j = 0; j < 9; j++) {
        var x = r.left + r.width * (i + 0.5) / 9, y = r.top + r.height * (j + 0.5) / 9, stack = D.elementsFromPoint(x, y), at = stack.indexOf(m.el);
        if (at < 0) at = stack.length;   // an inert page behind a menu is not hit at all: what is hit lies above
        for (var k = 0; k < at; k++) { var e = stack[k], n = els.indexOf(e); if (n >= 0) under.add(n); else if (!e.closest(SKIP)) above.add(e); }
      }
      m.over = under;   // pictures painted over this one
    });
    st.remove();
    var parents = new Set(); els.forEach(function (e) { for (var a = e.parentElement; a; a = a.parentElement) parents.add(a); });
    var over = new Set();
    above.forEach(function (e) { if (parents.has(e)) return; [e].concat(all(e)).forEach(function (d) { if (!parents.has(d) && els.indexOf(d) < 0 && getComputedStyle(d).visibility === 'visible') over.add(d); }); });
    return over;
  }
  function visibleList() {   // what was on screen, so the moment can be rebuilt
    var out = [], els = all(D.body);
    for (var i = 0; i < els.length && out.length < 60; i++) {
      var e = els[i], t = '';
      for (var n = e.firstChild; n; n = n.nextSibling) if (n.nodeType === 3) t += n.nodeValue;
      t = t.replace(/\s+/g, ' ').trim();
      if (!t || /^(SCRIPT|STYLE|NOSCRIPT)$/i.test(e.tagName) || e.closest(SKIP) || !seen(e)) continue;
      var r = e.getBoundingClientRect();
      out.push({ text: t.slice(0, 60), el: e.tagName.toLowerCase() + (e.id ? '#' + e.id : ''), x: Math.round(r.left), y: Math.round(r.top), w: Math.round(r.width), h: Math.round(r.height) });
    }
    return out;
  }
  function freeze() {
    var live = D.documentElement, c = live.cloneNode(true), la = all(live), ca = all(c), media = [];   // same order: index = twin
    la.forEach(function (e, i) {
      var tag = e.tagName.toLowerCase(); if (!/^(canvas|img|video)$/.test(tag) || e.closest(SKIP)) return;
      var v = seen(e), m = v && !(tag === 'img' && v.turned) ? snap(e, v) : null;
      if (m) { m.el = e; m.i = i; media.push(m); ca[i].setAttribute('data-gxdev-media', ''); }
      if (tag === 'img') return;
      var t = D.createElement('img'), s = getComputedStyle(e);   // keeps id, class and place: CSS by id must still match
      [].forEach.call(ca[i].attributes, function (a) { t.setAttribute(a.name, a.value); });
      t.setAttribute('src', BLANK);
      ['position', 'left', 'top', 'right', 'bottom', 'display', 'margin'].forEach(function (k) { t.style[k] = s[k]; });
      if (e.offsetWidth) { t.style.width = e.offsetWidth + 'px'; t.style.height = e.offsetHeight + 'px'; }
      ca[i].parentNode.replaceChild(t, ca[i]); ca[i] = t;
    });
    var over = stacking(media);
    media.sort(function (a, b) { return b.over.size - a.over.size; });   // lowest first
    la.forEach(function (e, i) {
      if (over.has(e)) ca[i].setAttribute('data-gxdev-over', '');
      var now = getComputedStyle(e);   // the copy restarts CSS animations (a fade-in starts invisible): pin what is shown now
      if (now.animationName !== 'none' && ca[i].style) { ca[i].style.setProperty('animation', 'none', 'important'); ca[i].style.opacity = now.opacity; ca[i].style.transform = now.transform; }
      if (e.tagName === 'TEXTAREA') ca[i].textContent = e.value; else if (e.tagName === 'SELECT') { if (ca[i].options[e.selectedIndex]) ca[i].options[e.selectedIndex].setAttribute('selected', ''); }
      else if (e.tagName === 'INPUT') { ca[i].setAttribute('value', e.value); if (e.checked) ca[i].setAttribute('checked', ''); }
      if (e.scrollTop || e.scrollLeft) [].forEach.call(ca[i].children, function (kid) { kid.style.translate = (-e.scrollLeft) + 'px ' + (-e.scrollTop) + 'px'; });   // no scroll in an SVG image
    });
    [].forEach.call(c.querySelectorAll('script,noscript,' + SKIP), function (e) { e.parentNode.removeChild(e); });
    var state = window.__devState(); state.visible = visibleList();
    return { el: c, w: innerWidth, h: innerHeight, sx: scrollX, sy: scrollY, state: state, media: media, over: over.size };
  }

  function toData(u) {
    if (cache[u]) return cache[u];
    return (cache[u] = fetch(u).then(function (r) { if (!r.ok) throw 0; return r.blob(); }).then(function (b) {
      return new Promise(function (res) { var f = new FileReader(); f.onload = function () { res(f.result); }; f.onerror = function () { res(''); }; f.readAsDataURL(b); }); }).catch(function () { return ''; }));
  }
  var URLRE = /url\(\s*(['"]?)([^'")]+)\1\s*\)/g;
  function inlineCss(txt) {
    var us = [], m; URLRE.lastIndex = 0;
    while ((m = URLRE.exec(txt))) if (!/^(data:|#)/.test(m[2])) us.push(m[2]);
    return Promise.all(us.map(function (u) { return toData(new URL(u, D.baseURI).href); })).then(function (ds) {
      var k = 0; return txt.replace(URLRE, function (all, qq, u) { if (/^(data:|#)/.test(u)) return all; var d = ds[k++]; return d ? 'url("' + d + '")' : 'none'; }); });
  }
  function render(f) {
    var c = f.el, jobs = [];
    [].forEach.call(c.querySelectorAll('style'), function (s) { jobs.push(inlineCss(s.textContent).then(function (t) { s.textContent = t; })); });
    [].forEach.call(c.querySelectorAll('[style*="url("]'), function (e) { jobs.push(inlineCss(e.getAttribute('style')).then(function (t) { e.setAttribute('style', t); })); });
    [].forEach.call(c.querySelectorAll('img[src]'), function (e) { var s = e.getAttribute('src'); e.removeAttribute('srcset'); e.removeAttribute('loading');
      if (!/^data:/.test(s)) jobs.push(toData(e.src || new URL(s, D.baseURI).href).then(function (d) { e.setAttribute('src', d || 'data:,'); })); });
    [].forEach.call(c.querySelectorAll('image'), function (e) { var s = e.getAttribute('href') || e.getAttribute('xlink:href'); if (s && !/^data:|^#/.test(s)) jobs.push(toData(new URL(s, D.baseURI).href).then(function (d) { e.setAttribute('href', d); e.removeAttribute('xlink:href'); })); });
    [].forEach.call(c.querySelectorAll('link'), function (e) { e.parentNode.removeChild(e); });
    return Promise.all(jobs).then(function () {
      var head = c.querySelector('head') || c, st = D.createElement('style');
      head.appendChild(st);
      if (f.sy || f.sx) { var body = c.querySelector('body'); if (body) body.style.translate = (-f.sx) + 'px ' + (-f.sy) + 'px'; }
      var base = 'html{width:' + f.w + 'px;height:' + f.h + 'px;overflow:hidden}' + (WEBKIT ? '*,*::before,*::after{box-shadow:none!important;text-shadow:none!important;filter:none!important;-webkit-backdrop-filter:none!important;backdrop-filter:none!important}' : '');
      function page(extra) {
        st.textContent = base + extra;
        var xml = new XMLSerializer().serializeToString(c);
        return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="' + f.w + '" height="' + f.h + '" viewBox="0 0 ' + f.w + ' ' + f.h + '"><foreignObject x="0" y="0" width="100%" height="100%">' + xml + '</foreignObject></svg>');
      }
      var under = page('[data-gxdev-media]{visibility:hidden!important}');
      var top = f.media.length && f.over ? page('html,body{background:transparent!important}html,html *{visibility:hidden!important}html [data-gxdev-over]{visibility:visible!important}') : null;
      var load = function (u) { return new Promise(function (res) { if (!u) return res(null); var im = new Image(); im.onload = function () { res(im); }; im.onerror = function () { res(null); }; im.src = u; }); };
      return Promise.all([load(under), load(top)]).then(function (ims) {
        var k = f.w <= 600 ? 1000 / f.w : Math.min(2, devicePixelRatio || 1), bg = getComputedStyle(D.body).backgroundColor;
        if (!bg || /^rgba\(.*, 0\)$|^transparent$/.test(bg)) bg = '#fff';
        function compose(below, above) {
          var cv = D.createElement('canvas'); cv.width = Math.round(f.w * k); cv.height = Math.round(f.h * k);
          var x = cv.getContext('2d'); x.scale(k, k); x.fillStyle = bg; x.fillRect(0, 0, f.w, f.h);
          if (below) x.drawImage(below, 0, 0, f.w, f.h);
          if (above !== false) f.media.forEach(function (m) {
            x.save(); x.beginPath(); x.rect(m.clip[0], m.clip[1], m.clip[2] - m.clip[0], m.clip[3] - m.clip[1]); x.clip();
            x.beginPath(); x.rect(m.box[0], m.box[1], m.box[2], m.box[3]); x.clip();
            x.globalAlpha = m.op; x.fillStyle = m.bg; x.fillRect(m.box[0], m.box[1], m.box[2], m.box[3]); x.drawImage(m.pic, m.x, m.y, m.w, m.h); x.restore();
          });
          if (above) x.drawImage(above, 0, 0, f.w, f.h);
          return cv.toDataURL('image/png');
        }
        return new Promise(function (res) {
          var n = 0;
          (function draw() {   // WebKit decodes the images inside a foreignObject late: redraw a few times, keep the last
            var out = null;
            try { if (ims[0]) out = { png: compose(ims[0], ims[1]) }; } catch (e) { }   // tainted or refused
            if (out && ++n < 4) return setTimeout(draw, 200);
            try {
              var alone = compose(null);
              if (!out) out = { png: alone, err: 'page copy failed', extra: [], svg: under };
              if (WEBKIT && !out.err) out.extra = [{ name: 'canvases', png: alone }, { name: 'page', png: compose(ims[0], false) }];
            } catch (e) { out = out || { svg: under, err: String(e && e.message) }; }
            res(out);
          })();
        });
      });
    });
  }

  /* ---------- UI (excluded from every shot by data-gxdev) ---------- */
  var css = D.createElement('style'); css.setAttribute('data-gxdev', '');
  css.textContent = [
    '.gxdev-btn{position:fixed;left:0;bottom:0;top:auto;z-index:2147483000;width:36px;height:26px;padding:0;border-radius:0 8px 0 0;border:1px solid #fff6;border-left:0;border-bottom:0;background:#1d1d24d9;color:#fff;font:600 13px/1 system-ui,sans-serif;cursor:pointer;opacity:.7}',
    '.gxdev-btn:hover,.gxdev-btn:focus-visible{opacity:1}.gxdev-cnt{left:38px;background:#b8402de6;opacity:.9}.gxdev-btn[hidden]{display:none}',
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
    if (box || starting) return;
    closeAll(); starting = true;
    nextFrame(function () { starting = false; openNote(); });   // right after the game drew its frame
  }
  function openNote() {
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
      return { build: BUILD, sent: new Date().toISOString(), page: location.pathname, items: queue.map(function (it, i) { return { n: i + 1, note: it.note, png: it.shot.png || null, svg: it.shot.png ? null : it.shot.svg, extra: it.shot.extra || [], err: it.shot.err, state: it.state }; }) };
    });
  }
  function shrink(u, w, max) {   // png data URL -> jpeg of at most `max` characters, so a GET-chunk upload stays short
    return new Promise(function (res) { if (!u || !/^data:image\/png/.test(u)) return res(u);
      var im = new Image(); im.onload = function () {
        var out, q = 0.6, k = Math.min(1, w / im.width);
        for (var n = 0; n < 8; n++) {
          var cv = D.createElement('canvas'); cv.width = Math.round(im.width * k); cv.height = Math.round(im.height * k);
          cv.getContext('2d').drawImage(im, 0, 0, cv.width, cv.height); out = cv.toDataURL('image/jpeg', q);
          if (out.length <= max) break;
          if (q > 0.35) q -= 0.12; else k *= 0.82;
        }
        res(out); }; im.onerror = function () { res(null); }; im.src = u; });
  }
  function small(it) {   // 1000 points wide for phones; a whole note stays near 320 KB of pictures
    var w = it.state.viewport.w <= 600 ? 1000 : 720;
    return Promise.all([shrink(it.png, w, 220000)].concat((it.extra || []).map(function (e) { return shrink(e.png, 500, 50000).then(function (j) { return { name: e.name, png: j }; }); })))
      .then(function (r) { return Object.assign({}, it, { png: r[0], svg: null, extra: r.slice(1) }); });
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
    return Promise.all(b.items.map(small)).then(function (items) {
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
