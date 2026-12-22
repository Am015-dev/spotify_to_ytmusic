// The fabric stall of the journey. window.JYSTALL.open(st, changed) shows the market as a full window over the page.
// st = the progress of journey-core.js (JYC.buy, refund, wear); changed(st) runs after every change. Needs only
// CLOTH (cloth.js), JYC (journey-core.js) and JOURNEY (journey.json); it knows nothing of the rest of the page.
var JYSTALL = (function () {
  'use strict';
  var K = CLOTH, T = K.things, TAU = Math.PI * 2;
  var SETS = { sea: [1, 4, 30], harvest: [13, 19, 20], berry: [15, 23, 28] };   // three cloths per set (indices of CLOTH.F: blues; ochre, moss, rust; plum, rose, plum print)
  var LINES = {
    sea: 'Blue, sand and coral cloths for every patch.', harvest: 'Ochre, rust, moss and cream cloths for every patch.', berry: 'Plum, rose, madder and navy cloths for every patch.',
    'b-plum': 'A plum binding round your quilt.', 'b-navy': 'A navy binding round your quilt.', 'b-gold': 'A golden binding round your quilt.',
    'k-pearl': 'Pearl buttons on the income spots.', 'k-sky': 'Sky blue buttons on the income spots.', 'k-coral': 'Coral buttons on the income spots.',
    't-thimble': 'A thimble is your piece on the track.', 't-bloom': 'A flower is your piece on the track.', 't-goose': 'A goose is your piece on the track. Honk.',
    'h-red': 'Red thread for the running stitches.', 'h-navy': 'Navy thread for the running stitches.'
  };
  var ST = null, CH = null, SEL = null, root = null;

  // ---------- pictures: drawn in a box 100 units wide, foot at 0,0 (as the things of cloth.js)
  function TH(f) { return function (g, w, h, a, b) { g.scale(w / 100, w / 100); f(g, a, b, 100 * h / w); }; }
  function R(x, y, w, h) { return 'M' + x + ' ' + y + 'H' + (x + w) + 'V' + (y + h) + 'H' + x + 'Z'; }
  T.stallcloth = TH(function (g, id) {   // three folded cloths of a set
    var s = SETS[id] || SETS.sea;
    K.piece(g, R(6, 8, 80, 20), Object.assign(K.cloth(s[0]), { h: 2.4, e: 3, s: '#fdf6e4', i: 4, sw: 1.1 }));
    K.piece(g, R(12, 36, 76, 20), Object.assign(K.cloth(s[1]), { h: 2.4, e: 3, s: '#fdf6e4', i: 4, sw: 1.1 }));
    K.piece(g, R(8, 64, 84, 22), Object.assign(K.cloth(s[2]), { h: 2.4, e: 3, s: '#fdf6e4', i: 4, sw: 1.1 }));
  });
  T.stallborder = TH(function (g, hex) {   // a sewn frame corner in one colour
    K.piece(g, 'M4 4H56V18H18V56H4Z', { c: '#' + hex, m: 'cotton', h: 2.6, e: 3, s: '#fdf6e4', i: 3, sw: 1.1 });
    K.piece(g, 'M60 4H96V96H82V18H60Z', { c: '#' + hex, m: 'cotton', h: 1, e: 1.5 });
  });
  T.stallawning = TH(function (g) {   // madder and cream stripes with a scalloped hem, 100 x 20 units
    for (var i = 0; i < 8; i++) {
      var x = i * 12.5, c = i % 2 ? '#f7eedb' : '#b9473c';
      K.piece(g, 'M' + x + ' 0H' + (x + 12.5) + 'V12A6.25 6.25 0 0 1 ' + x + ' 12Z', { c: c, m: 'cotton', h: 2, e: 2.4 });
    }
  });
  T.basket = TH(function (g) {
    K.piece(g, 'M16 44H84L77 90H23Z', { c: '#c9a06a', m: 'linen', h: 3, e: 4, s: '#8d6147', i: 5, sw: 1.2, sl: 6, sg: 4 });
    K.piece(g, 'M20 44Q50 6 80 44', { w: 6, c: '#8d6147', h: 1.6 });
    K.button(g, 38, 60, 8, '#e08d70', 2); K.button(g, 60, 66, 8, '#e9b24a', 2);
  });
  T.purse = TH(function (g) {
    K.piece(g, 'M18 46Q18 28 50 28Q82 28 82 46V82Q82 90 74 90H26Q18 90 18 82Z', { c: '#7b4869', m: 'felt', h: 3, e: 4, s: '#f1d68c', i: 5, sw: 1.2, sl: 6, sg: 4 });
    K.piece(g, 'M30 34Q50 10 70 34', { w: 4, c: '#e9b24a', h: 1.4 });
    K.button(g, 50, 60, 7, '#e9b24a', 2);
  });
  T.bell = TH(function (g) {
    K.piece(g, 'M50 14V26', { w: 4, c: '#8d6147', h: 1 });
    K.piece(g, 'M30 70Q30 28 50 26Q70 28 70 70L80 80H20Z', { c: '#e9b24a', m: 'felt', h: 3, e: 4 });
    K.piece(g, 'M42 84Q50 94 58 84Z', { c: '#8d6147', h: 1.2 });
  });
  T.goose = TH(function (g) {
    K.piece(g, 'M26 64Q22 40 44 36Q60 34 64 48Q72 46 78 50Q66 54 64 66Q60 84 40 84Q28 82 26 64Z', { c: '#fbf5e6', m: 'knit', h: 2.6, e: 3, s: '#c8b28a', i: 4, sw: 1.2 });
    K.piece(g, 'M62 48Q62 24 78 22Q88 24 86 34Q80 40 70 50Z', { c: '#fbf5e6', m: 'knit', h: 2, e: 2 });
    K.piece(g, 'M84 26L96 31L84 36Z', { c: '#e08d70', h: 1 });
    g.fillStyle = '#33261f'; g.beginPath(); g.arc(78, 30, 2.2, 0, TAU); g.fill();
  });

  // the picture of a good: tools and tokens by their art name, cloth sets, borders, buttons and threads by their colour
  function pic(it, w) {
    if (it.art) return K.url(it.art, w);
    if (it.kind === 'cloth') return K.url('stallcloth:' + it.id, w);
    if (it.kind === 'border') return K.url('stallborder:' + it.c.slice(1), w);
    if (it.kind === 'button') return K.url('button:' + it.c.slice(1), w);
    return K.url('spool:' + it.c.slice(1), w);   // thread
  }

  // ---------- data helpers
  function goods() { var J = window.JOURNEY || {}; return (J.tools || []).concat(J.looks || []); }
  function byId(id) { var list = goods(); for (var i = 0; i < list.length; i++) if (list[i].id === id) return list[i]; return null; }
  function isTool(it) { return !it.kind; }
  function inUse(st, it) { return isTool(it) ? st.tool === it.id : st.look[it.kind] === it.id; }
  function status(st, it) { if (inUse(st, it)) return 'In use'; if (st.own[it.id]) return 'Yours'; return it.price + ' coins'; }
  function line(it) { return it.text || LINES[it.id] || ''; }
  function el(tag, cls, txt) { var e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; }
  function act(a, label) { var b = el('button', 'jys-act' + (a === 'buy' ? ' go' : ''), label); b.type = 'button'; b.setAttribute('data-a', a); b.onclick = function () { doAct(a); }; return b; }

  // ---------- actions
  function doAct(a) {
    var it = byId(SEL); if (!it || !ST) return;
    var ok = a === 'buy' ? JYC.buy(ST, it.id) : a === 'use' ? JYC.wear(ST, it.id) : JYC.refund(ST, it.id);
    if (ok && CH) CH(ST);
    render();
  }

  // ---------- drawing the window
  function grid(st) {
    var g = root.querySelector('.jys-grid'); g.textContent = '';
    goods().forEach(function (it) {
      var b = el('button', 'jys-good' + (it.id === SEL ? ' on' : ''));
      b.type = 'button'; b.setAttribute('data-id', it.id); b.setAttribute('aria-label', it.name + ', ' + status(st, it));
      var im = el('img', 'jys-pic'); im.src = pic(it, 120); im.alt = ''; im.draggable = false;
      b.appendChild(im); b.appendChild(el('span', 'jys-name', it.name)); b.appendChild(el('span', 'jys-tag', status(st, it)));
      b.onclick = function () { SEL = it.id; render(); };
      g.appendChild(b);
    });
  }
  function counter(st) {
    var c = root.querySelector('.jys-counter'); c.textContent = '';
    var it = byId(SEL); if (!it) return;
    var big = el('img', 'jys-big'); big.src = pic(it, 190); big.alt = ''; big.draggable = false; c.appendChild(big);
    var info = el('div', 'jys-info');
    info.appendChild(el('h3', 'jys-h', it.name)); info.appendChild(el('p', 'jys-line', line(it))); info.appendChild(el('p', 'jys-st', status(st, it)));
    var row = el('div', 'jys-acts');
    if (!st.own[it.id]) {
      var miss = it.price - (st.coins | 0);
      row.appendChild(act('buy', miss > 0 ? miss + ' coins missing' : 'Buy'));
      row.lastChild.disabled = miss > 0;
    } else {
      row.appendChild(act('use', inUse(st, it) ? 'Take off' : 'Use'));
      row.appendChild(act('give', 'Give back'));
    }
    info.appendChild(row); c.appendChild(info);
  }
  function render() {
    if (!root || !ST) return;
    root.querySelector('.jys-cn').textContent = 'Coins ' + (ST.coins | 0);
    grid(ST); counter(ST);
  }
  function close() { if (root && root.parentNode) root.parentNode.removeChild(root); root = null; }
  function open(st, changed) {
    if (!window.JYC || !window.JOURNEY || !st) return;
    if (!getComputedStyle(document.documentElement).getPropertyValue('--cl-linen')) K.cssVars();
    close(); ST = st; CH = typeof changed === 'function' ? changed : null;
    var list = goods(); SEL = list.length ? list[0].id : null;
    list.some(function (it) { if (inUse(st, it)) { SEL = it.id; return true; } return false; });
    root = el('div', 'jys'); root.id = 'jystall';
    root.setAttribute('role', 'dialog'); root.setAttribute('aria-modal', 'true'); root.setAttribute('aria-label', 'The fabric stall');
    var top = el('header', 'jys-top'), back = el('button', 'jys-back', 'Back');
    back.type = 'button'; back.setAttribute('data-a', 'back'); back.onclick = close;
    var coins = el('span', 'jys-coins'), ci = el('img', 'jys-coinpic'); ci.src = K.url('button:e9b24a', 28); ci.alt = ''; coins.appendChild(ci); coins.appendChild(el('span', 'jys-cn', ''));
    top.appendChild(back); top.appendChild(el('h2', 'jys-title', 'The fabric stall')); top.appendChild(coins);
    var aw = el('div', 'jys-awning'); aw.style.backgroundImage = 'url(' + K.url('stallawning', 600, 120) + ')';
    aw.appendChild(el('span', 'jys-post jys-l')); aw.appendChild(el('span', 'jys-post jys-r'));
    var tilly = el('img', 'jys-tilly'); tilly.src = K.url('doll:tilly', 190); tilly.alt = 'Tilly'; aw.appendChild(tilly);
    var shelf = el('div', 'jys-shelves'); shelf.appendChild(el('div', 'jys-grid'));
    root.appendChild(top); root.appendChild(aw); root.appendChild(shelf); root.appendChild(el('div', 'jys-counter'));
    document.body.appendChild(root);
    render();
  }
  return { open: open, close: close };
})();
