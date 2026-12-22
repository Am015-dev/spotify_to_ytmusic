// gx-rules.js: the rules book of every game (owner 22 Dec: readable, easy to follow, buttons to jump). Look: gx-rules.css. How-to: GX-KIT.md, 12.
(function () {
 var D = document, C = null, root = null, at = '', back = null, find = '';
 var esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
 var pages = function () { return (typeof C.pages === 'function' ? C.pages() : C.pages).filter(function (p) { return !p.on || p.on(); }); };
 var mem = function (v) { try { if (v === undefined) return localStorage.getItem('gxr-' + C.key); localStorage.setItem('gxr-' + C.key, v); } catch (e) { return ''; } };
 var txt = function (s) { return String(s).replace(/\[\[([^|\]]+)\|([^\]]+)\]\]/g, '<button type="button" class="gxr-a" data-gxr="$1">$2</button>'); };
 function pic(p) { if (typeof p === 'function') { try { p = p(); } catch (e) { p = ''; } } if (!p) return ''; if (p.nodeType) return p.tagName === 'CANVAS' ? '<img alt="" src="' + p.toDataURL() + '">' : p.outerHTML; return /^\s*</.test(p) ? p : '<img alt="" src="' + esc(p) + '">'; }
 function body(p) {
  var h = '', open = '', go = function (tag) { if (open !== tag) { if (open) h += '</' + open.split(' ')[0] + '>'; if (tag) h += '<' + tag + '>'; open = tag; } };
  p.blocks.forEach(function (b) {
   var k = b[0];
   if (k === 'step') { go('ol class="gxr-steps"'); h += '<li><div>' + txt(b[1]) + '</div></li>'; }
   else if (k === 'row') { go('ul class="gxr-rows"'); h += '<li><span class="gxr-pic" aria-hidden="true">' + pic(b[1]) + '</span><div><b>' + txt(b[2]) + '</b>' + (b[3] ? '<span>' + txt(b[3]) + '</span>' : '') + '</div></li>'; }
   else {
    go('');
    if (k === 'heading') h += '<h3>' + b[1] + '</h3>';
    else if (k === 'table') h += '<table>' + b[1].map(function (r, i) { return '<tr>' + r.map(function (c) { return i ? '<td>' + txt(c) + '</td>' : '<th scope="col">' + c + '</th>'; }).join('') + '</tr>'; }).join('') + '</table>';
    else if (k === 'example') h += '<figure><div class="gxr-ex" aria-hidden="true">' + pic(b[1]) + '</div><figcaption>' + txt(b[2]) + '</figcaption></figure>';
    else h += '<p' + (k === 'note' ? ' class="gxr-note"' : '') + '>' + txt(b[1]) + '</p>';
   }
  });
  go(''); return h;
 }
 var plain = function (p) { return (p.title + ' ' + JSON.stringify(p.blocks)).replace(/<[^>]*>/g, ' ').toLowerCase(); };
 var list = function (P) { var hit = P.filter(function (p) { return !find || plain(p).indexOf(find) > -1; }); return hit.map(function (p) { return '<li><button type="button" data-gxr="' + p.id + '"' + (p.id === at ? ' aria-current="page"' : '') + '>' + esc(p.title) + '</button></li>'; }).join('') || '<li class="gxr-none">No page has this word.</li>'; };
 function draw(index) {
  var P = pages(), i = Math.max(0, P.findIndex(function (p) { return p.id === at; })), p = P[i], pv = P[i - 1], nx = P[i + 1]; at = p.id; mem(at);
  root.classList.toggle('idx', !!index);
  root.querySelector('.gxr-of').textContent = index ? '' : (i + 1) + ' of ' + P.length;
  root.querySelector('nav').innerHTML = (P.length > 12 ? '<input type="search" placeholder="Find a word" aria-label="Find a word in the rules" value="' + esc(find) + '">' : '') + '<ul>' + list(P) + '</ul>';
  var a = root.querySelector('article'); a.style.cssText = p.size ? '--p:' + p.size[0] + 'px;--q:' + p.size[1] + 'px' : ''; a.innerHTML = '<h2 tabindex="-1">' + esc(p.title) + '</h2>' + body(p); a.scrollTop = 0;
  root.querySelector('footer').innerHTML = (pv ? '<button type="button" data-gxr="' + pv.id + '">Back</button>' : '<span></span>') + '<button type="button" class="gxr-toc" data-gxr=":index">Contents</button>' +
   (nx ? '<button type="button" class="go" data-gxr="' + nx.id + '">Next: ' + esc(nx.title) + '</button>' : '<button type="button" class="go" data-gxr=":close">Close the rules</button>');
  var cur = root.querySelector('nav [aria-current]'), n = root.querySelector('nav'); if (cur && n.scrollHeight > n.clientHeight) n.scrollTop = cur.offsetTop - n.clientHeight / 2;
  (index ? cur || n : a.querySelector('h2')).focus({ preventScroll: true });
 }
 function go(id) { if (id === ':close') return G.close(); if (id === ':index') return draw(true); at = id; draw(); }
 function build() {
  root = D.createElement('div'); root.id = 'gxr'; root.className = 'gxr'; root.hidden = true;
  root.innerHTML = '<section class="gxr-book" role="dialog" aria-modal="true" aria-label="' + esc(C.title || 'Rules') + '"><header><b>' + esc(C.title || 'Rules') + '</b><span class="gxr-of"></span><button type="button" class="gxr-x" data-gxr=":close" aria-label="Close"><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M4 4l12 12M16 4L4 16"/></svg></button></header><nav aria-label="Contents"></nav><article></article><footer></footer></section>';
  var c = C.colors || {}; for (var k in c) root.style.setProperty('--gxr-' + k, c[k]); if (C.font) root.style.setProperty('--gxr-font', C.font);
  root.addEventListener('click', function (e) { e.stopPropagation(); if (e.target === root) return G.close(); var b = e.target.closest('[data-gxr]'); if (b) go(b.dataset.gxr); });
  ['pointerdown', 'pointerup', 'mousedown', 'mouseup', 'touchstart', 'touchend', 'wheel'].forEach(function (t) { root.addEventListener(t, function (e) { e.stopPropagation(); }, { passive: true }); });   // nothing reaches the table under the book
  root.addEventListener('input', function (e) { find = e.target.value.trim().toLowerCase(); root.querySelector('nav ul').innerHTML = list(pages()); });
  D.body.appendChild(root);
 }
 // the book has the keyboard while it is open: the game must not hear a key
 function key(e) {
  if (!G.isOpen()) return; e.stopImmediatePropagation(); if (e.type !== 'keydown' || e.ctrlKey || e.metaKey || e.altKey) return;
  var inField = e.target.tagName === 'INPUT', b;
  if (e.key === 'Escape') { e.preventDefault(); G.close(); }
  else if (!inField && e.key === 'ArrowRight') { b = root.querySelector('footer .go'); if (b && b.dataset.gxr !== ':close') go(b.dataset.gxr); }
  else if (!inField && e.key === 'ArrowLeft') { b = root.querySelector('footer button:first-child'); if (b && !b.classList.contains('gxr-toc')) go(b.dataset.gxr); }
  else if (e.key === 'Tab') {
   var F = [].filter.call(root.querySelectorAll('button,input'), function (x) { return x.offsetParent; }), a = D.activeElement, k = F.indexOf(a);
   if (e.shiftKey ? k <= 0 && !(a && a.tagName === 'H2') : k === F.length - 1) { e.preventDefault(); F[e.shiftKey ? F.length - 1 : 0].focus(); }
  }
 }
 var G = window.GXR = {
  init: function (o) {
   C = o; ['keydown', 'keyup', 'keypress'].forEach(function (t) { window.addEventListener(t, key, true); });
   var sel = '[data-gxr-open]' + (o.opens ? ',' + o.opens : '') + (o.drawer ? ',[data-gx="' + o.drawer + '"]' : '');
   D.addEventListener('click', function (e) { var b = e.target.closest && e.target.closest(sel); if (!b || b.disabled) return; e.preventDefault(); e.stopImmediatePropagation(); G.open(b.dataset.gxrOpen); }, true);
   if (o.drawer && typeof GX !== 'undefined' && GX.show) { var show = GX.show; GX.show = function (id) { if (id === o.drawer) { if (this.open) this.close(); return G.open(); } return show.apply(this, arguments); }; }
  },
  open: function (id) { if (!root) build(); if (!G.isOpen()) back = D.activeElement; root.hidden = false; D.documentElement.classList.add('gxr-on'); find = ''; at = id || mem() || ''; draw(); if (C.onOpen) C.onOpen(); },
  close: function () { if (!G.isOpen()) return; root.hidden = true; D.documentElement.classList.remove('gxr-on'); if (back && back.isConnected && back.focus) back.focus({ preventScroll: true }); if (C.onClose) C.onClose(); },
  isOpen: function () { return !!root && !root.hidden; },
  pages: function () { return pages(); }
 };
})();
