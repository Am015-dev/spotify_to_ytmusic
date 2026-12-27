/* Wildhaven rendering (global WHR): pure DOM builders from the engine state G and a plan P (what the current human decision lights up).
   The controller (play.js) owns the game loop and calls WHR.all(G, P). No game rules here: legality comes from WH.legal via the plan. */
var WHR = (function () {
  'use strict';
  var N = window.WH_NAMES || {}, D = WH.DATA, CARD = WH.CARD;
  if (N.icons) N.icons.sea = 'Sea animal'; if (N.buildings) { N.buildings.tank2 = 'Small Tank'; N.buildings.tank5 = 'Big Tank'; }   // the Sea Wing's own words
  function el(tag, cls, txt) { var e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; }
  function nm(id) { id = String(id).replace(/(\d)w$/, '$1'); return (N.cards && N.cards[id]) || (CARD[id] && CARD[id].name) || (D.sea.finals.concat(D.wing.finals).filter(function (f) { return f.id === id; })[0] || {}).name || id; }
  function actName(a) { return (N.actions && N.actions[a]) || a; }
  function bldName(b) { return (N.buildings && N.buildings[b]) || (CARD[b] && CARD[b].name) || b; }
  function homeName(c) { var b = !c.std && c.sp && c.sp[0] && { pz: 'petting', rh: 'reptile', av: 'aviary', aq: c.sp[0].n > 2 ? 'tank5' : 'tank2' }[c.sp[0].t]; return b ? bldName(b) : ''; }   // an animal that only lives in a special building
  function iconName(k) { return (N.icons && N.icons[k]) || k; }
  var ACTIMG = { animals: 'ui-act-animals', build: 'ui-act-build', cards: 'ui-act-cards', assoc: 'ui-act-association', sponsors: 'ui-act-sponsors' };
  var SVGNS = 'http://www.w3.org/2000/svg';
  function sv(tag, at) { var e = document.createElementNS(SVGNS, tag); for (var k in at) e.setAttribute(k, at[k]); return e; }
  // small inline icons (no emoji)
  var IC = {
    money: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9" fill="#f6c659"/><path d="M12 7v10M9.5 9.5h4a1.8 1.8 0 010 3.6h-3a1.8 1.8 0 000 3.6h4" stroke="#6b5468" stroke-width="1.8" fill="none"/></svg>',
    appeal: '<svg viewBox="0 0 24 24"><path d="M3.5 5h17A1.5 1.5 0 0122 6.500V9.500a2.500 2.500 0 000 5V17.500a1.500 1.500 0 01-1.500 1.500h-17A1.500 1.500 0 012 17.500V14.500a2.500 2.500 0 000-5V6.500A1.500 1.500 0 013.500 5z" fill="#ea5a22"/><path d="M12 7.200l1.500 3.100 3.400.5-2.500 2.400.6 3.400-3-1.600-3 1.600.6-3.400-2.500-2.400 3.400-.5z" fill="#fff"/></svg>',
    cons: '<svg viewBox="0 0 24 24"><path d="M3.500 20.500C1.500 9.500 9 2.500 21 3c.8 12-6 19.500-17.500 17.500z" fill="#3f9d58"/><path d="M4 20L16 8M8.500 15.500V10.500M11.500 12.500h4.500" stroke="#fff" stroke-width="1.6" fill="none" stroke-linecap="round"/></svg>',
    rep: '<svg viewBox="0 0 24 24"><path d="M12 2l7 3v6c0 5-3 8.5-7 11-4-2.5-7-6-7-11V5z" fill="#9476be"/><path d="M8.5 12l2.5 2.5 4.5-5" stroke="#fff" stroke-width="2" fill="none"/></svg>',
    x: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9" fill="#5b4a6e" stroke="#c9d6e2" stroke-width="1.6"/><path d="M8.5 8.5l7 7M15.5 8.5l-7 7" stroke="#fff" stroke-width="2.4"/></svg>',
    worker: '<svg viewBox="0 0 24 24"><circle cx="12" cy="7" r="4" fill="#ea9159"/><path d="M5 21c0-5 3-8 7-8s7 3 7 8z" fill="#ea9159"/></svg>',
    brk: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9" fill="none" stroke="#6b5468" stroke-width="2"/><path d="M12 7v5l3 3" stroke="#6b5468" stroke-width="2" fill="none"/></svg>',
    card: '<svg viewBox="0 0 24 24"><rect x="5" y="3" width="14" height="18" rx="2" fill="#f6efdc" stroke="#c08f63" stroke-width="1.6"/><path d="M8 8h8M8 12h8M8 16h5" stroke="#6b5468" stroke-width="1.4"/></svg>',
    sci: '<svg viewBox="0 0 24 24"><path d="M9 3h6M10 3v6l-5 9a2 2 0 002 3h10a2 2 0 002-3l-5-9V3" fill="#e9f4ff" stroke="#c08f63" stroke-width="1.6"/></svg>',
    info: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9" fill="#5b4a6e"/><path d="M12 10.5v6M12 7.2v.6" stroke="#fff" stroke-width="2.2" stroke-linecap="round"/></svg>',
    lock: '<svg viewBox="0 0 24 24"><path d="M7 10V7a5 5 0 0110 0v3h1.5v11h-13V10zm2 0h6V7a3 3 0 00-6 0z" fill="#5b4a6e"/></svg>',
    up: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9" fill="#f0be58"/><path d="M12 6.5l5.5 6h-3.5v5h-4v-5H6.5z" fill="#5b4a6e"/></svg>',
    rock: '<svg viewBox="0 0 24 24"><path d="M12 2.5l8.2 4.75v9.5L12 21.5l-8.2-4.75v-9.5z" fill="#b0a59b"/><circle cx="10" cy="11" r="2.4" fill="#908375"/><circle cx="14.5" cy="14.5" r="2" fill="#908375"/></svg>',
    water: '<svg viewBox="0 0 24 24"><path d="M12 2.5l8.2 4.75v9.5L12 21.5l-8.2-4.75v-9.5z" fill="#73bae7"/><path d="M7 12c1.5-1.5 3-1.5 4.5 0s3 1.5 4.5 0" stroke="#fff" stroke-width="1.6" fill="none"/></svg>',
    zoo: '<svg viewBox="0 0 24 24"><path d="M3 21V9l9-6 9 6v12h-6v-6a3 3 0 0 0-6 0v6z" fill="#a276be"/></svg>',
    hexz: '<svg viewBox="0 0 24 24"><path d="M12 2.5l8.2 4.75v9.5L12 21.5l-8.2-4.75v-9.5z" fill="#a4d582"/></svg>',
    inc: '<svg viewBox="0 0 24 24"><circle cx="10" cy="14" r="6.5" fill="#f6c659"/><path d="M17.5 11V3.5M14.3 6.7l3.2-3.2 3.2 3.2" stroke="#6b5468" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>'
  };
  IC.clever = '<svg viewBox="0 0 24 24"><rect x="3" y="3" width="12" height="18" rx="2" fill="#f6efdc" stroke="#c08f63" stroke-width="1.6"/><path d="M8 7.500l2-1.500v8" stroke="#6b5468" stroke-width="2" fill="none"/><path d="M22 12h-5.500M19 9l-3 3 3 3" stroke="#3e82d7" stroke-width="2.4" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  IC.again = '<svg viewBox="0 0 24 24"><rect x="5" y="2.5" width="14" height="19" rx="2" fill="#f6efdc" stroke="#c08f63" stroke-width="1.6"/><path d="M15.5 9.500a4.3 4.3 0 10.8 3.5" stroke="#39b64d" stroke-width="2.2" fill="none" stroke-linecap="round"/><path d="M16.5 6v4h-4z" fill="#39b64d"/></svg>';
  IC.spon = '<svg viewBox="0 0 24 24"><rect x="7" y="3" width="13" height="18" rx="2" fill="#e8c8dc" stroke="#c08f63" stroke-width="1.6"/><path d="M10 9h7M10 13h7M10 17h4" stroke="#6b5468" stroke-width="1.5"/><circle cx="7" cy="8" r="5" fill="#f6c659"/><path d="M7 5.500v5" stroke="#6b5468" stroke-width="1.6"/></svg>';
  IC.twice = '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9.5" fill="#456acf"/><path d="M5.5 9.500l4 5M9.5 9.500l-4 5M12.5 9.500c1-2 5.5-2 5 .8-.3 1.8-3 2.7-5 4.700h5.5" stroke="#fff" stroke-width="1.9" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  IC.uni = '<svg viewBox="0 0 24 24"><path d="M12 3l9 5.500H3z" fill="#bcd9ee" stroke="#c08f63" stroke-width="1.5" stroke-linejoin="round"/><path d="M4.5 9h15v9h-15z" fill="#dcecf7" stroke="#c08f63" stroke-width="1.5"/><path d="M8 10.500v6.500M12 10.500v6.500M16 10.500v6.5" stroke="#6b5468" stroke-width="1.7"/><path d="M3 20h18" stroke="#6b5468" stroke-width="2.4"/></svg>';
  IC.partner = '<svg viewBox="0 0 24 24"><path d="M2 9l5-3 5 2.500L17 6l5 3-2.5 6-3 .5-4 3.5-5-4.500L4 14z" fill="#e5ce9d"/><path d="M12 8.500L8.5 12c1.5 1.5 3 1 4.5-.500l4 3.5" stroke="#6b5468" stroke-width="1.5" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  IC.folder = '<svg viewBox="0 0 24 24"><path d="M3 6h7l2 2.500h9V20H3z" fill="#eec675"/><rect x="7.5" y="10.5" width="6.5" height="8" rx="1" fill="#f6efdc" stroke="#c08f63" stroke-width="1.3"/></svg>';
  IC.pen = '<svg viewBox="0 0 24 24"><path d="M4 6.500l3-5h6l3 5-3 5H7z" fill="#c39664"/><path d="M11.5 16.500l3-5h6l3 5-3 5h-6z" transform="translate(-2 0)" fill="#d5af7c"/></svg>';
  IC.house = '<svg viewBox="0 0 24 24"><path d="M3 11l9-7 9 7v10H3z" fill="#96c3a0"/><path d="M7 21V13h10v8M7 17h10M12 13v8" stroke="#6b5468" stroke-width="1.4" fill="none"/></svg>';
  IC.tuck = '<svg viewBox="0 0 24 24"><rect x="4" y="9" width="11" height="12" rx="1.5" transform="rotate(-8 9 15)" fill="#d8c49b"/><rect x="8" y="3" width="12" height="15" rx="1.5" fill="#f6efdc" stroke="#c08f63" stroke-width="1.5"/><path d="M14 6.500v8M11 11.500l3 3 3-3" stroke="#39b64d" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  IC.kiosk = '<svg viewBox="0 0 24 24"><path d="M4 10h16v11H4z" fill="#f3e3bd" stroke="#c08f63" stroke-width="1.5"/><path d="M2.500 10L5 3.500h14L21.500 10z" fill="#dc6d59"/><path d="M8.500 3.500L7.500 10M15.500 3.500L16.500 10M12 3.500V10" stroke="#fff5e0" stroke-width="1.6"/><path d="M7 14h10" stroke="#6b5468" stroke-width="1.8"/></svg>';
  IC.patron = '<svg viewBox="0 0 24 24"><path d="M12 13.500l3 7.500-3-2-3 2z" fill="#cd6576"/><circle cx="12" cy="9" r="6.500" fill="#f6c659"/><path d="M12 5.300l1.200 2.500 2.700.3-2 1.900.6 2.700-2.500-1.400-2.500 1.400.6-2.700-2-1.900 2.700-.3z" fill="#fff5d8" stroke="#c08f63" stroke-width=".7"/></svg>';
  function ic(k, cls) { var s = el('span', 'wh-ic ' + (cls || '')); s.innerHTML = IC[k] || ''; s.setAttribute('aria-hidden', 'true'); return s; }
  function picIcon(k) {
    var u = WHART.icon(k);
    if (u) { var i = el('img', 'wh-pic'); i.src = u; i.alt = iconName(k); i.title = iconName(k); return i; }
    var s = ic(k === 'sci' ? 'sci' : 'card'); s.title = iconName(k); return s;
  }
  function stat(k, v, label, eng) {
    var b = el('div', 'wh-stat wh-s-' + k); b.appendChild(ic(k));
    var t = el('span', 'wh-sv', String(v)); if (eng) t.setAttribute('data-engine', eng); b.appendChild(t);
    if (label) b.appendChild(el('span', 'wh-sl', label));
    return b;
  }

  // ------------------------------------------------------------------ card faces
  // the conditions printed on a card, each with what I have now (null outside a game): the same list on the small and the large card
  var REQN = { pz: 'Partner zoo', rep: 'Reputation', maxAppeal: 'Appeal', a2: 'Animals card upgraded', s2: 'Sponsors card upgraded' }, REQI = { pz: 'zoo', rep: 'rep', maxAppeal: 'appeal', a2: 'up', s2: 'up' };
  function reqs(id, G, seat) {
    var r = (CARD[id] || {}).req || {}, p = G && G.pl[seat], c = p && WH.icons(G, seat);
    return Object.keys(r).map(function (k) {
      var have = !p ? null : k === 'a2' ? +!!p.up.animals : k === 's2' ? +!!p.up.sponsors : k === 'pz' ? WH.zoosFor(G, seat, id) : k === 'rep' ? p.rep : k === 'maxAppeal' ? p.appeal : c[k] || 0;
      return { k: k, need: k === 'maxAppeal' && p ? WH.limit(G, r[k]) : r[k], have: have, name: k === 'pz' && (CARD[id].cont || []).length ? 'Partner zoo ' + iconName(CARD[id].cont[0]) : REQN[k] || iconName(k), ic: function () { return REQI[k] ? ic(REQI[k]) : picIcon(k); }, flag: k === 'a2' || k === 's2', max: k === 'maxAppeal', bad: have != null && (k === 'maxAppeal' ? have > WH.limit(G, r[k]) : have < r[k]) };
    });
  }
  function reqChips(id, G, seat) {   // small card: picture and number, red until I have it
    var l = reqs(id, G, seat), a = CARD[id] || {}, w = el('span', 'wh-needs'); if (!l.length && !a.rock && !a.water) return null;
    ['rock', 'water'].forEach(function (k) { if (a[k]) l.push({ need: a[k], have: null, name: k + ' beside the pen', ic: function () { return ic(k); } }); });
    l.forEach(function (q) { var x = el('i', q.bad ? 'wh-nono' : ''); x.appendChild(q.ic()); if (!q.flag) x.appendChild(document.createTextNode((q.max ? '\u2264' : '') + q.need)); w.appendChild(x); });
    w.setAttribute('role', 'img'); w.setAttribute('aria-label', 'needs ' + l.map(function (q) { return q.flag ? q.name : (q.max ? 'at most ' : '') + q.need + ' ' + q.name; }).join(', ')); return w;
  }
  // what a project counts, one line a level, in words
  var UPTO = { 4: 'size 4+', 3: 'size 3', 2: 'size 1-2' };
  function projLines(c) {
    var k = c.icon, what = k === 'kinds' ? 'different animal kinds' : k === 'lands' ? 'different continents' : k === 'small' ? 'animals of size 1-2' : k === 'large' ? 'animals of size 4+' : c.kind === 'breed' ? iconName(k) + ' animals with a partner zoo for their continent' : iconName(k) + ' icons';
    var out = [c.kind === 'release' ? 'Release: one ' + iconName(k) + ' animal leaves your zoo for good (you lose its appeal). Its size sets the reward:' : 'Counts your ' + what + ':'];
    (c.slots || []).forEach(function (s) { out.push((c.kind === 'release' ? UPTO[s.need] : s.need + ' or more') + ' \u2192 +' + s.cp + ' conservation'); });
    return out;
  }
  // upgraded (II) side of each action card, from the engine's side 2
  var UPWORDS = { animals: '2 animals from strength 3, also from the display', build: 'several buildings a turn, and the II buildings and spaces', cards: 'more cards, also from the display; reputation past 9', assoc: 'several tasks a turn, donations, more partner zoos', sponsors: 'several sponsors, also from the display; double money' };
  // everything an animal or sponsor needs before it can be played: [words, met]
  function needList(c, id, G, seat) {
    var p = G.pl[seat], out = reqs(id, G, seat).map(function (q) { return [(q.max ? 'At most ' : '') + (q.flag ? 'Upgraded ' + (q.k === 'a2' ? 'Animals' : 'Sponsors') + ' card' : q.need + ' ' + q.name) + (q.have == null || q.flag ? '' : ' (you have ' + q.have + ')'), !q.bad, q.ic()]; });
    if (c.type === 'animal') {
      var fits = WH.homes(G, seat, c).length > 0, free = p.bld.filter(function (b) { return /^enc/.test(b.type) && !b.occ && !b.blocked && b.cells.length >= c.size; });
      out.push([homeName(c) && !c.std ? 'A free home: ' + homeName(c) : 'An empty pen of size ' + c.size + ' or more', fits || !(homeName(c) && !c.std) && free.length > 0, ic('hexz')]);
      ['rock', 'water'].forEach(function (k) { if (c[k]) out.push([c[k] + ' ' + k + ' space' + (c[k] > 1 ? 's' : '') + ' touching that pen', fits || free.some(function (b) { return WH.API.adjCount(p, b.cells, k === 'rock' ? 'R' : 'W') >= c[k]; }), ic(k)]); });
      var cost = WH.animalCost(G, seat, c); out.push([cost + ' money (you have ' + p.money + ')', p.money >= cost, ic('money')]);
    } else {
      var have = WH.strength(G, seat, 'sponsors') + (p.up.sponsors ? 1 : 0);
      out.unshift(['Sponsors strength ' + c.lvl + ' (yours reaches ' + have + '). The purple number is strength, not money', have >= c.lvl, ic('up')]);
    }
    return out;
  }
  function discounts(c, p) {   // the lasting reasons this animal is cheaper for this zoo (mirrors WH.animalCost)
    var N = (window.WH_NAMES || {}).icons || {}, has = function (n) { return p.spons.some(function (s) { return CARD[s].n === n; }); }, out = [];
    p.partners.forEach(function (z) { if (c.cont.indexOf(z) >= 0) out.push('partner zoo ' + (N[z] || z)); });
    if (has(229) && c.size <= 2) out.push(nm('s229'));
    if (has(230) && c.size >= 4) out.push(nm('s230'));
    return out.join(', ');
  }
  function card(id, o) {
    o = o || {};
    var c = CARD[id] || {}, type = c.type || (/^a/.test(id) ? 'animal' : /^s/.test(id) ? 'sponsor' : /^p/.test(id) ? 'project' : 'other');
    var e = el(o.tag || 'div', 'wh-card wh-' + type + (o.mini ? ' wh-mini' : '') + (o.big ? ' wh-big' : '') + (o.dock ? ' wh-dockc' : ''));
    e.setAttribute('data-card', id);
    var top = el('div', 'wh-ctop'); top.appendChild(el('span', 'wh-cname', nm(id)));
    var cost = type === 'animal' ? (o.seat != null && WH.animalCost ? safe(function () { return WH.animalCost(o.G, o.seat, c); }, c.cost) : c.cost) : type === 'sponsor' ? c.lvl : null;
    if (cost != null) { var cc = el('span', 'wh-cost' + (type === 'sponsor' ? ' wh-lvl' : ''), String(cost)); cc.title = type === 'sponsor' ? 'Sponsor level ' + cost : 'Costs ' + cost + ' money'; top.appendChild(cc); }
    e.appendChild(top);
    if (o.big && type === 'animal' && o.G && cost < c.cost) e.appendChild(el('div', 'wh-need wh-pline', 'Price ' + c.cost + ' - ' + (c.cost - cost) + ': ' + (discounts(c, o.G.pl[o.seat]) || 'your discount')));
    var art = el('div', 'wh-cart'), u = WHART.card(id);
    if (u) { var im = el('img'); im.src = u; im.alt = ''; im.loading = 'lazy'; im.draggable = false; art.appendChild(im); }
    e.appendChild(art);
    var row = el('div', 'wh-icons');
    if (type === 'animal') {
      (c.cat || []).forEach(function (k) { row.appendChild(picIcon(k)); });
      (c.cont || []).forEach(function (k) { row.appendChild(picIcon(k)); });
      var dk = function (k, n, w) { var x = el('span', 'wh-req wh-dk wh-' + k); x.appendChild(ic(k === 'size' ? 'hexz' : k)); x.appendChild(document.createTextNode(String(n))); x.setAttribute('aria-label', w); x.title = w; return x; };   /* phone dock cards: icon + number */
      if (o.dock) { row.appendChild(dk('size', c.size, 'Size ' + c.size)); if (c.rock) row.appendChild(dk('rock', c.rock, c.rock + ' rock')); if (c.water) row.appendChild(dk('water', c.water, c.water + ' water')); }
      else {
      var sz = el('span', 'wh-size', homeName(c) ? 'Lives in: ' + homeName(c) : 'Size ' + c.size); row.appendChild(sz);
      if (c.rock) row.appendChild(el('span', 'wh-req wh-rock', c.rock + ' rock'));
      if (c.water) row.appendChild(el('span', 'wh-req wh-water', c.water + ' water'));
      }
    } else if (type === 'sponsor') {
      (c.icons || []).forEach(function (k) { row.appendChild(picIcon(k)); });
      row.appendChild(el('span', 'wh-size', 'Sponsor'));
    } else if (type === 'project') {
      row.appendChild(el('span', 'wh-size', 'Project'));
      if (!o.big) (c.slots || []).forEach(function (s) { row.appendChild(el('span', 'wh-req', s.need + ' : +' + s.cp)); });
    }
    if (!o.mini) e.appendChild(row);
    if (o.big && type === 'project') projLines(c).forEach(function (t) { e.appendChild(el('div', 'wh-need wh-pline', t)); });
    if (o.big && o.G && (type === 'animal' || type === 'sponsor')) {
      if (type === 'animal') e.appendChild(el('div', 'wh-need wh-pline', 'Adds to your zoo: ' + (c.cat || []).concat(c.cont || []).map(iconName).join(', ')));
      if (o.needs !== false) needList(c, id, o.G, o.seat).forEach(function (q) { var x = el('div', 'wh-need' + (q[1] ? ' wh-met' : ' wh-nono')); x.appendChild(q[2]); x.appendChild(document.createTextNode(q[0] + (q[1] ? ': met' : ': not yet'))); e.appendChild(x); });
    }
    if (!o.mini && !o.dock && c.text) {   /* phone dock cards: no rules text (the i button reads it big) */
 var tb = el('div', 'wh-ctext wh-len-' + (c.text.length > 150 ? 'xl' : c.text.length > 95 ? 'l' : c.text.length > 50 ? 'm' : 's'), c.text); e.appendChild(tb); if (!o.big) fitText(e, tb, id); }
    var gain = el('div', 'wh-gain');
    if (c.ap) { var g1 = el('span', 'wh-g wh-g-ap'); g1.appendChild(ic('appeal')); g1.appendChild(document.createTextNode('+' + c.ap)); gain.appendChild(g1); }
    if (c.cp) { var g2 = el('span', 'wh-g wh-g-cp'); g2.appendChild(ic('cons')); g2.appendChild(document.createTextNode('+' + c.cp)); gain.appendChild(g2); }
    if (c.rp) { var g3 = el('span', 'wh-g wh-g-rp'); g3.appendChild(ic('rep')); g3.appendChild(document.createTextNode('+' + c.rp)); gain.appendChild(g3); }
    if (gain.childNodes.length) e.appendChild(gain);
    if (!o.big && !o.noInfo) { var ib = el('button', 'wh-cinfo'); ib.type = 'button'; ib.setAttribute('aria-label', 'Read ' + nm(id)); ib.appendChild(ic('info')); ib.setAttribute('data-zoom', id); e.appendChild(ib); }
    return e;
  }
  function safe(f, d) { try { var v = f(); return v == null ? d : v; } catch (e) { return d; } }
  // shrink the effect text until it fits its box (12px floor); if it still does not fit, add a "More" button that opens the zoom
  function fitText(card, tb, id) {
    var run = function () {
      if (!tb.isConnected) return;
      var F = innerWidth >= 1000 ? 16 : 12;   /* smallest card text: 12 px phone, 16 px PC; below that the face shows the ability word + More */
      var max = parseFloat(getComputedStyle(tb).fontSize) || F, size = Math.max(max, F), tries = 0;
      tb.style.fontSize = size + 'px';
      if (tb.parentNode && tb.clientHeight === 0 && tb.scrollHeight === 0) return;
      while (tb.scrollHeight > tb.clientHeight + 1 && size > F && tries++ < 12) { size = Math.max(F, size - 0.5); tb.style.fontSize = size + 'px'; }
      // still too long at 12px: show only the ability word (text before the first colon) and a More button; never clipped text
      if (tb.scrollHeight > tb.clientHeight + 1 || tb.clientHeight < 13) {
        var c0 = (CARD[id] && CARD[id].text) || tb.textContent, k = c0.indexOf(':');
        tb.textContent = k > 0 && k < 28 ? c0.slice(0, k) : '';
        if (!tb.textContent || tb.scrollHeight > tb.clientHeight + 1) tb.style.display = 'none';
        var more = el('button', 'wh-more', 'More'); more.type = 'button'; more.setAttribute('data-zoom', id);
        more.setAttribute('aria-label', 'Read all of ' + nm(id)); card.appendChild(more);
      }
    };
    if (typeof requestAnimationFrame === 'function') requestAnimationFrame(run); else run();
  }

  // ------------------------------------------------------------------ hex map
  var HR = 23, CX = HR * 1.5, HH = HR * Math.sqrt(3);   // flat-top hex: circumradius, column step, height
  function center(r, c) { return [HR + c * CX, (c & 1 ? HH / 2 : HH) + r * HH]; }   // odd columns sit half a space higher
  // bonus kind -> icon key in IC, plain name, one-line effect, optional number shown next to the icon
  // printed bonuses: code -> [icon, name, what it does, number shown]
  var BONUS = {
    x: ['x', 'X-token', 'Take 1 X-token.', ''],
    m2: ['money', '2 money', 'Gain 2 money.', '2'],
    m5: ['money', '5 money', 'Gain 5 money.', '5'],
    m10: ['money', '10 money', 'Gain 10 money.', '10'],
    m12: ['money', '12 money', 'Gain 12 money.', '12'],
    card: ['card', 'Card', 'Take 1 card from the deck or from the display in reach.', ''],
    rep: ['rep', 'Reputation', 'Gain 1 reputation.', '1'],
    rep2: ['rep', '2 reputation', 'Gain 2 reputation.', '2'],
    worker: ['worker', 'Helper', 'Wake 1 more helper for Association tasks.', ''],
    clever: ['clever', 'Quick Wit', 'After this action you may move any action card to slot 1.', ''],
    spon: ['spon', 'Sponsor for money', 'Play a sponsor from your hand: pay money equal to its level.', ''],
    mult: ['twice', 'Double token', 'Put it on an action card: next time you may do that action twice.', ''],
    zoo: ['partner', 'Partner zoo', 'Take a partner zoo for free.', ''],
    uni: ['uni', 'University', 'Take a university for free.', ''],
    kiosk: ['kiosk', 'Free kiosk', 'Place 1 kiosk for free.', ''],
    patron: ['patron', 'Patron', 'Turn deck cards over until a sponsor shows and take it.', ''],
    x3: ['x', '3 X-tokens', 'Take 3 X-tokens.', '3'],
    cp1: ['cons', 'Conservation', 'Gain 1 conservation.', '1'],
    cp2: ['cons', '2 conservation', 'Gain 2 conservation.', '2'],
    upgrade: ['up', 'Upgrade', 'Upgrade one of your action cards.', ''],
    det: ['again', 'Drive', 'After this action take one more action.', ''],
    house: ['house', 'Animal house', 'Build a reptile house or an aviary for free, also without the Build upgrade.', ''],
    isnap: ['folder', 'Display card', 'Take any 1 card from the display.', ''],
    ienc2: ['pen', 'Size 2 pen', 'Build a size 2 pen for free.', ''],
    im5: ['money', '5 money', 'Gain 5 money.', '5'],
    inccp: ['cons', 'Conservation', 'Gain 1 conservation.', '1'],
    ispon: ['spon', 'Sponsor for money', 'Play a sponsor from your hand: pay money equal to its level.', ''],
    iclever2: ['clever', 'Quick Wit twice', 'Move any action card to slot 1, twice.', '2'],
    tuck2: ['tuck', 'Tuck 2 cards', 'Tuck up to 2 hand cards for 2 appeal each.', '2'] };
  var INCOME = /^(ishark|icard|iperson|isnap|ienc2|im5|inccp|ispon|iclever2|tuck2)$/;   // left-edge spaces that pay now and at every break
  var BONORDER = ['x', 'm2', 'm5', 'm10', 'card', 'rep', 'worker', 'clever', 'spon', 'mult', 'zoo', 'uni', 'kiosk', 'patron'];
  // one bonus badge: round cream disc, icon (nested svg from IC) and optional small number; <title> gives the plain name
  function bonusG(kind, cx, cy) {   // ONE style for every printed space: a 32-unit cream disc (32 px on a phone), one drop shadow, a 24-unit icon, the amount in a small white disc
    var key = kind === 'lock' ? 'lock' : (BONUS[kind] || ['x'])[0], g = upright(sv('g', { class: 'wh-bon wh-bon-' + kind }), cx, cy);
    var t = sv('title', {}); t.textContent = kind === 'lock' ? 'Locked: needs an upgraded Build card' : (BONUS[kind] || [0, kind])[1]; g.appendChild(t);
    g.appendChild(sv('circle', { cx: cx, cy: cy + 1.6, r: 16, fill: 'rgba(75,36,80,.2)' }));
    g.appendChild(sv('circle', { cx: cx, cy: cy, r: 16, fill: kind === 'lock' ? '#e6dcea' : '#fffaf0', stroke: kind === 'lock' ? '#cbbcd3' : '#f0c98c', 'stroke-width': 2 }));
    var holder = sv('g', {});
    holder.innerHTML = (IC[key] || IC.x).replace('<svg viewBox="0 0 24 24">', '<svg x="' + (cx - 12) + '" y="' + (cy - 12) + '" width="24" height="24" viewBox="0 0 24 24">');
    while (holder.firstChild) g.appendChild(holder.firstChild);
    var num = (BONUS[kind] || [])[3];
    if (num) { g.appendChild(sv('circle', { cx: cx + 10, cy: cy + 9, r: 7.5, fill: '#fff', stroke: '#f0c98c', 'stroke-width': 1.4 })); var n2 = sv('text', { x: cx + 10, y: cy + 13, 'text-anchor': 'middle', style: 'font-size:11px;font-weight:800', fill: '#4a3540' }); n2.textContent = num; g.appendChild(n2); }
    return g;
  }
  // the printed special places of the advanced zoo maps, drawn in one style: T tower, O open area, K kitchen, H trade dock, I study house
  var FEAT = {
    T: '<path d="M-8 13L-4-5H4L8 13M-6 5H6M-5 0H5" fill="none" stroke="#6b5468" stroke-width="2"/><path d="M-8-13H8V-5H-8z" fill="#edd19c"/><path d="M-10-13L0-19 10-13z" fill="#d46a54"/><path d="M-4-12v6M0-12v6M4-12v6" stroke="#6b5468" stroke-width="1.2"/>',
    O: '<path d="M-13 12V-6M13 12V-6" stroke="#6b5468" stroke-width="3"/><path d="M-15-6Q0-20 15-6" fill="none" stroke="#6b5468" stroke-width="3"/><path d="M-12 12L-1 8V-9L-12-4zM12 12L1 8V-9L12-4z" fill="#e7c183"/>',
    K: '<path d="M-14-2H14V13H-14z" fill="#f3e3bd" stroke="#c08f63" stroke-width="1.6"/><path d="M-17-2L-11-14H11L17-2z" fill="#65a95e"/><circle cx="0" cy="6" r="5" fill="#fff" stroke="#c08f63" stroke-width="1.3"/><path d="M-9 2V11M-10.500 2v3h3V2M9 2V11M9 2q3 3 0 5" fill="none" stroke="#6b5468" stroke-width="1.4"/>',
    H: '<path d="M-17 11H17" stroke="#6b5468" stroke-width="4"/><path d="M-8 11V-14L10-8M-8-5L4-10" fill="none" stroke="#6b5468" stroke-width="2.4"/><path d="M10-8V0" stroke="#6b5468" stroke-width="1.3"/><path d="M5 0H15V8H5z" fill="#dca25b"/><path d="M-15 3H-10V9H-15z" fill="#dca25b"/>',
    I: '<path d="M-15 13V-4L0-12 15-4V13z" fill="#dfe7ec" stroke="#c08f63" stroke-width="1.7" stroke-linejoin="round"/><path d="M-9 13V0M-3 13V0M3 13V0M9 13V0" stroke="#6b5468" stroke-width="2"/><path d="M-17 13H17" stroke="#6b5468" stroke-width="2.4"/><circle cx="0" cy="-6" r="2.200" fill="#5b4a6e"/>' };
  function featG(t, cx, cy) {
    var g = upright(sv('g', { class: 'wh-feat wh-feat-' + t }), cx, cy), h = sv('g', { transform: 'translate(' + cx + ' ' + cy + ')' });
    h.innerHTML = '<ellipse cx="0" cy="14" rx="15" ry="3" fill="rgba(0,0,0,.25)"/>' + FEAT[t]; g.appendChild(h); return g;
  }
  // what makes each zoo map special: [short name of the place, what it does]
  var MAPTX = {
    A: 'A first pen and a kiosk already stand here. No special place.', B: 'An empty map without a special place. Good for a second game.',
    C: 'Lookout tower: an animal in a pen beside it brings 2 extra appeal.', D: 'Open areas: a pen beside one counts as 2 spaces bigger.',
    E: 'The spaces around the lake pay back 2 money each.', F: 'Trade dock: build beside it, then sell 1 hand card a turn for 3 money.',
    G: 'Garden kitchen: every built space around it pays 1 money at each break.', H: 'Study house: build beside it, then every animal may miss 1 condition.',
    I: 'Three spaces give a free kiosk. Cover all three: every kiosk pays 1 more.', J: 'Three patron spaces each find you a sponsor. Cover all three: sponsors count 1 level lower.' };
  function mapInfo(id) { var m = D.everyMap.filter(function (x) { return x.id === id; })[0]; return m ? { id: id, name: m.name, text: MAPTX[id] || MAPTX[id.charAt(0)], tag: m.tag } : null; }
  function mapPreview(id) {   // the bare map, for choosing one
    var m = D.everyMap.filter(function (x) { return x.id === id; })[0], b = m.kiosk ? [{ type: 'kiosk', cells: [m.kiosk], an: [], printed: true }, { type: 'enc3', cells: m.enc3.slice(), an: [] }] : [];
    var s = map({ pl: [{ map: id, bld: b, got: {} }] }, 0, {}); s.setAttribute('aria-label', m.name); return s;
  }
  /* ground: a tile picture (tile-grass / tile-water / tile-rock / tile-path) when present, else a drawn texture; any image size fits
     (the pattern stretches it to one tile, preserveAspectRatio slice) */
  var MEADOW = [null, ['#f6cf8c', '#e0ad5c'], ['#d9c8ec', '#b49cd3'], ['#b0e0d4', '#7cc0b0']];   // a rival's meadow has its own colour (autumn, heather, sea-green): only yours is green
  function groundDefs(defs, seat, no) {
    var own = window.WHP && WHP.seat ? WHP.seat() : 0, mw = no === own ? null : MEADOW[no] || MEADOW[1];
    var T = { g: mw ? ['', mw[0], '<path d="M4 14l1-4M5 14l2-3M18 6l1-4M19 6l2-3M11 22l1-3M12 22l2-3" stroke="' + mw[1] + '" stroke-width="1.2"/>'] : ['', '#b4dc88', '<path d="M5 14q-1-3-2-4M5 14v-5M5 14q1-3 2-4M19 7q-1-3-2-4M19 7v-5M19 7q1-3 2-4" stroke="#8fc266" stroke-width="1.4" fill="none" stroke-linecap="round"/><circle cx="24" cy="20" r="1.7" fill="#fff"/><circle cx="24" cy="20" r=".7" fill="#f7c23c"/><circle cx="12" cy="24" r="1.4" fill="#f7a8bc"/>'],
      w: ['', '#86cbe8', ''],
      r: ['', '#d9d0d0', ''],
      p: ['', '#fbe6bd', ''] };
    Object.keys(T).forEach(function (k) {
      var pt = sv('pattern', { id: 'whg' + seat + k, patternUnits: 'userSpaceOnUse', width: 30, height: 30 });
      pt.appendChild(sv('rect', { width: 30, height: 30, fill: T[k][1] }));
      var gg = sv('g', {}); gg.innerHTML = T[k][2]; pt.appendChild(gg);
      defs.appendChild(pt);
    });
  }
  /* COMPOSITION pass (8 Dec): the zoo reads as a zoo. Grass plots are inset so pale paths run between them; rock and water are
     terrain (boulders, ponds) that fill their cells and merge; every pen is ONE fenced enclosure (a fence along the outline of the
     union of its cells) on a ground that matches the pen; each animal stands centred in its own cell, sized to fit inside it, clipped
     to that cell (no pixel leaves it). Upright pieces carry data-up="cx,cy" so the phone's quarter turn keeps them upright in place. */
  function hexK(cx, cy, k) { var p = [], r = HR * k; for (var i = 0; i < 6; i++) { var a = Math.PI / 180 * 60 * i; p.push((cx + r * Math.cos(a)).toFixed(2) + ',' + (cy + r * Math.sin(a)).toFixed(2)); } return p.join(' '); }
  var PENG = { earth: ['#cbe39b', '<path d="M5 9l1-3M7 9l1-3M20 22l1-3M22 22l1-3" stroke="#a5c974" stroke-width="1.2"/><ellipse cx="18" cy="9" rx="4" ry="2" fill="#e6cd93" opacity=".7"/><ellipse cx="8" cy="22" rx="3" ry="1.6" fill="#c2a46a" opacity=".6"/>'],
    wet: ['#b9e0a4', '<ellipse cx="20" cy="10" rx="5" ry="2.2" fill="#8ccbe4" opacity=".9"/><path d="M6 22l1-4M8 22l1-3M10 22l0-4" stroke="#86b86c" stroke-width="1.2"/>'],
    gravel: ['#e3dad2', '<circle cx="6" cy="7" r="2" fill="#cbbfb8"/><circle cx="19" cy="15" r="2.6" fill="#c4b7b0"/><circle cx="11" cy="24" r="1.6" fill="#d3c8c0"/><circle cx="25" cy="25" r="1.4" fill="#beb0aa"/>'],
    sand: ['#fbe3b0', '<circle cx="7" cy="8" r="1.1" fill="#cdb070"/><circle cx="21" cy="18" r="1.3" fill="#cdb070"/><path d="M4 24q4-2 8 0" stroke="#d3b77a" stroke-width="1" fill="none"/>'],
    straw: ['#fbe08f', '<path d="M3 8l9 3M15 5l9 4M6 20l10-2M18 24l9-3" stroke="#c9a54c" stroke-width="1.1"/>'],
    net: ['#cdebc0', '<path d="M0 0L30 30M30 0L0 30" stroke="#a9cf98" stroke-width=".8" opacity=".7"/>'],
    paving: ['#fbeccb', '<path d="M0 10h30M0 20h30M10 0v10M22 10v10M6 20v10" stroke="#ecd3a2" stroke-width=".9"/>'] };
  var PENKIND = { reptile: 'sand', aviary: 'net', petting: 'straw', kiosk: 'paving', pavilion: 'paving', tank2: 'wet', tank5: 'wet' };
  function penGround(I, b) {
    if (PENKIND[b.type]) return PENKIND[b.type];
    var w = 0, r = 0; b.cells.forEach(function (k) { (I.nb[k] || []).forEach(function (n) { var t = I.cells[n].t; if (WH.MAP.isT(t, 'W')) w++; if (WH.MAP.isT(t, 'R')) r++; }); });
    return w ? 'wet' : r ? 'gravel' : 'earth';
  }
  function boulders(g, cx, cy, k) {   // rock terrain: three boulders that fill the cell
    var q = sv('g', { transform: 'translate(' + cx + ' ' + (cy + 1) + ') scale(' + k + ')' });
    q.innerHTML = '<ellipse cx="0" cy="10" rx="17" ry="4" fill="rgba(75,36,80,.14)"/><path d="M-16 9q-2-12 7-15q8-3 12 6q2 6 0 9z" fill="#a99ca6"/><path d="M-15 6q0-10 7-12q7-2 10 6q-6-3-9 0q-4 4-8 6z" fill="#c4b9c0"/><path d="M-1 10q0-10 8-11q9 0 10 11z" fill="#b5a9b1"/><path d="M1 6q2-7 7-7q5 0 7 5q-5-2-8 0q-3 1-6 2z" fill="#d6ccd2"/>'; g.appendChild(q);
  }
  function pond(g, cx, cy) {   // water terrain: soft waves
    var q = sv('g', { transform: 'translate(' + cx + ' ' + cy + ')' }); q.innerHTML = '<path d="M-13 -5q3.2 -4 6.500 0t6.500 0M0 6q3.2 -4 6.500 0t6.500 0" fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round" opacity=".85"/>'; g.appendChild(q);
  }
  function upright(g, cx, cy) { g.setAttribute('data-up', cx.toFixed(1) + ',' + cy.toFixed(1)); return g; }
  // one animal token, centred in its cell, inside the cell with a margin; the cell clip keeps every pixel in
  function animalTok(seat, aid, cx, cy, R, d, clipId, k) {
    var cg = upright(sv('g', { class: 'wh-acell', 'data-cell': k, 'data-cx': cx.toFixed(1), 'data-cy': cy.toFixed(1) }), cx, cy);
    var a = sv('g', { class: 'wh-animal', 'data-an': aid, style: '--d:' + d.toFixed(2) + 's' });
    var bod = sv('g', { class: 'wh-abody' }), u = WHART.alone(aid), bx = WHART.box(aid) || [0, 0, 1, 1], q = Math.min(R * 2 / bx[2], R * 1.9 / bx[3]), w = bx[2] * q, h = bx[3] * q, by = cy + R * .86;   // the animal itself stands in its pen, feet on the ground
    a.appendChild(sv('ellipse', { cx: cx, cy: by, rx: w * .46, ry: R * 0.13, fill: 'rgba(75,36,80,.22)', class: 'wh-shadow' }));
    if (u) bod.appendChild(sv('image', { href: u, x: (cx - w / 2).toFixed(1), y: (by - h).toFixed(1), width: w.toFixed(1), height: h.toFixed(1) }));
    a.appendChild(bod); cg.appendChild(a); return cg;
  }
  function fenceD(I, cells) {   // the outline of the union of the cells (edges not shared with another cell of the same pen)
    var cs = cells.map(function (k) { var c = I.cells[k]; return center(c.r, c.c); }), d = '';
    cs.forEach(function (c) {
      for (var i = 0; i < 6; i++) {
        var am = Math.PI / 180 * (60 * i + 30), nx = c[0] + 2 * HR * 0.866 * Math.cos(am), ny = c[1] + 2 * HR * 0.866 * Math.sin(am);
        if (cs.some(function (o) { return Math.abs(o[0] - nx) < 5 && Math.abs(o[1] - ny) < 5; })) continue;
        var a0 = Math.PI / 180 * 60 * i, a1 = Math.PI / 180 * (60 * i + 60);
        d += 'M' + (c[0] + HR * Math.cos(a0)).toFixed(2) + ' ' + (c[1] + HR * Math.sin(a0)).toFixed(2) + 'L' + (c[0] + HR * Math.cos(a1)).toFixed(2) + ' ' + (c[1] + HR * Math.sin(a1)).toFixed(2);
      }
    });
    return d;
  }
  var mapN = 0;   // each drawn map gets its own svg ids: the big board and its seat thumbnail share a seat, and a hidden copy must not blank the other
  function map(G, seat, P) {
    var sid = seat + '_' + (++mapN);
    P = P || {};
    var p = G.pl[seat], I = WH.MAP.info(p.map), out = I.m.extra ? CX : 0;   // a dock or study house stands left of the first column
    var W = 8 * CX + 2 * HR + 4 + out, H = 7 * HH + 4;
    var s = sv('svg', { viewBox: (-2 - out) + ' -2 ' + W.toFixed(1) + ' ' + H.toFixed(1), class: 'wh-mapsvg', role: 'img', 'aria-label': 'Zoo map' });
    s.setAttribute('preserveAspectRatio', 'xMidYMid meet');
    var defs = sv('defs', {}); var cp = sv('clipPath', { id: 'whcirc' + sid, clipPathUnits: 'objectBoundingBox' }); cp.appendChild(sv('circle', { cx: .5, cy: .5, r: .5 })); defs.appendChild(cp);
    groundDefs(defs, sid, seat);
    Object.keys(PENG).forEach(function (k) { var pt = sv('pattern', { id: 'whpg' + sid + k, patternUnits: 'userSpaceOnUse', width: 30, height: 30 }); pt.appendChild(sv('rect', { width: 30, height: 30, fill: PENG[k][0] })); var gg = sv('g', {}); gg.innerHTML = PENG[k][1]; pt.appendChild(gg); defs.appendChild(pt); });
    s.appendChild(defs);
    var cellClip = function (k) { var id = 'whcc' + sid + '-' + k.replace(',', '-'); if (!defs.querySelector('#' + id)) { var c = I.cells[k], xy = center(c.r, c.c), q = sv('clipPath', { id: id }); q.appendChild(sv('polygon', { points: hexK(xy[0], xy[1], 1) })); defs.appendChild(q); } return id; };
    var owner = {}; p.bld.forEach(function (b, bi) { b.cells.forEach(function (k) { owner[k] = bi; }); });
    var lit = P.hex || {}, ghost = {}; (P.ghost || []).forEach(function (k) { ghost[k] = 1; });
    var changed = {}; (P.changed || []).forEach(function (k) { changed[k] = 1; });
    var grounds = p.bld.map(function (b) { return b.blocked ? 'gravel' : penGround(I, b); });
    // paving under the whole board: the paths between the plots
    var pave = sv('g', { class: 'wh-paving' });
    I.keys.forEach(function (k) { var c = I.cells[k], xy = center(c.r, c.c); pave.appendChild(sv('polygon', { points: hexK(xy[0], xy[1], 1.04), fill: 'url(#whg' + sid + 'p)', 'data-pave': c.c })); });
    s.appendChild(pave);
    I.keys.forEach(function (k) {
      var cell = I.cells[k], xy = center(cell.r, cell.c), bi = owner[k], terr = /[RTK]/.test(cell.t) ? 'r' : /[WO]/.test(cell.t) ? 'w' : /[HI]/.test(cell.t) ? 'p' : 'g';
      var g = sv('g', { class: 'wh-hex wh-t' + terr, 'data-cell': k });
      var full = bi != null || terr !== 'g', fill = 'url(#whg' + sid + terr + ')';
      if (bi != null) fill = p.bld[bi].blocked ? '#d3c8c4' : 'url(#whpg' + sid + grounds[bi] + ')';
      g.appendChild(sv('polygon', { points: hexK(xy[0], xy[1], full ? 1.02 : 0.9), fill: fill, stroke: 'none', 'stroke-width': 0.8, class: 'wh-ground' }));
      if (bi == null && FEAT[cell.t]) g.appendChild(featG(cell.t, xy[0], xy[1]));
      else if (bi == null && terr === 'r') boulders(g, xy[0], xy[1], 1);
      else if (bi == null && terr === 'w') pond(g, xy[0], xy[1]);
      if (bi != null && p.bld[bi].blocked) { var rt = sv('title', {}); rt.textContent = 'Rubble: cannot build here'; g.appendChild(rt); boulders(g, xy[0], xy[1], 0.8); }
      if (bi == null && /\d/.test(cell.t)) g.appendChild(bonusG('lock', xy[0], xy[1]));
      else if (bi == null && cell.bonus && !(p.got && p.got[k])) g.appendChild(bonusG(cell.bonus, xy[0], xy[1]));
      if (lit[k]) { g.setAttribute('class', g.getAttribute('class') + ' wh-legal'); g.setAttribute('data-legal', '1'); }
      if (ghost[k]) g.setAttribute('class', g.getAttribute('class') + ' wh-ghost');
      if (changed[k]) g.setAttribute('class', g.getAttribute('class') + ' wh-changed');
      g.appendChild(sv('polygon', { points: hexK(xy[0], xy[1], 0.98), fill: 'transparent', class: 'wh-hit' }));
      s.appendChild(g);
    });
    if (window.WH_PUI) WH_PUI.ground(s, I, p, { sv: sv, center: center, hexK: hexK, fenceD: fenceD, upright: upright, name: iconName });
    // buildings: ONE fenced outline per pen, pictures and animals each centred in their own cell
    p.bld.forEach(function (b, bi) {
      var cx = 0, cy = 0, cc = b.cells.map(function (k) { var c = I.cells[k], xy = center(c.r, c.c); cx += xy[0]; cy += xy[1]; return { k: k, x: xy[0], y: xy[1] }; });
      cx /= cc.length; cy /= cc.length;
      cc.sort(function (a, c) { return Math.hypot(a.x - cx, a.y - cy) - Math.hypot(c.x - cx, c.y - cy) || a.k.localeCompare(c.k); });   // the most central cell first
      var g = sv('g', { class: 'wh-bld wh-b-' + b.type, 'data-bld': bi, 'data-cells': b.cells.join(' '), 'data-cx': cc[0].x.toFixed(1), 'data-cy': cc[0].y.toFixed(1), 'pointer-events': 'none' });
      var fd = fenceD(I, b.cells), enc = /^enc/.test(b.type);
      if (!b.blocked) {
        g.appendChild(sv('path', { d: fd, class: 'wh-fence', stroke: enc ? '#b9824f' : '#e8a06c', 'stroke-width': 7, 'stroke-linecap': 'round', fill: 'none' }));
        g.appendChild(sv('path', { d: fd, class: 'wh-fence2', stroke: enc ? '#ffe6bd' : '#fff3dc', 'stroke-width': 2.6, 'stroke-dasharray': enc ? '2.6 6' : 'none', 'stroke-linecap': 'round', fill: 'none' }));
      }
      var an = b.an || [];
      if (!b.blocked) {
        var slots = cc.slice(), picCell = null;
        var u2 = WHART.bld(b.type);
        if (!enc && an.length < cc.length) picCell = slots.shift();
        if (picCell) {
          var pic = upright(sv('g', { class: 'wh-bpic', 'clip-path': 'url(#' + cellClip(picCell.k) + ')' }), picCell.x, picCell.y);
          if (u2) pic.appendChild(sv('image', { href: u2, x: picCell.x - 17, y: picCell.y - 18, width: 34, height: 32 }));
          else { var X = picCell.x, Y = picCell.y - 1; pic.appendChild(sv('circle', { cx: X, cy: Y, r: 15, fill: '#fffaf0' })); pic.appendChild(sv('path', { d: 'M' + (X - 8) + ' ' + (Y + 7) + 'v-7l8-6 8 6v7z M' + (X - 2.5) + ' ' + (Y + 7) + 'v-5h5v5', fill: '#e2684c' })); var bt = sv('title', {}); bt.textContent = bldName(b.type); pic.appendChild(bt); }
          g.appendChild(pic);
        }
        // one animal per cell; more animals than cells (big houses) share cells two by two, smaller
        var per = Math.max(1, Math.ceil(an.length / Math.max(1, slots.length)));
        an.forEach(function (aid, j) {
          var sc = slots[Math.floor(j / per) % Math.max(1, slots.length)] || cc[0], sub = j % per, R = per > 1 ? 9.5 : enc && cc.length > 3 ? 27 : enc && cc.length > 1 ? 21 : 16, ox = per === 1 ? 0 : (sub - (per - 1) / 2) * 19;
          g.appendChild(animalTok(sid, aid, sc.x + ox, sc.y, R, ((bi * 3 + j) % 7) * 0.37, cellClip(sc.k), sc.k));
        });
        if (enc && an.length) {   // the pen's other cells are lived in: a bush, a log, a water trough (small, centred, inside the cell)
          var used = Math.ceil(an.length / per);
          slots.slice(used).forEach(function (sc, j) {
            var pr = upright(sv('g', { class: 'wh-prop', 'clip-path': 'url(#' + cellClip(sc.k) + ')' }), sc.x, sc.y), X = sc.x, Y = sc.y, kind = (bi + j) % 3;
            var pg = sv('g', { transform: 'translate(' + X + ' ' + Y + ')' }); pr.appendChild(pg);   // a tree, a log, a pond
            pg.innerHTML = '<ellipse cx="0" cy="10" rx="11" ry="3" fill="rgba(75,36,80,.14)"/>' + (kind === 0 ? '<rect x="-1.8" y="1" width="3.6" height="9" rx="1" fill="#a5785a"/><circle cx="0" cy="-5" r="9" fill="#6fa552"/><circle cx="-1" cy="-6.500" r="7.6" fill="#86bf64"/>' : kind === 1 ? '<rect x="-11" y="1" width="22" height="9" rx="4.500" fill="#b97f52"/><rect x="-11" y="1" width="22" height="6" rx="3" fill="#d09a6a"/><ellipse cx="8" cy="5.500" rx="3" ry="4" fill="#f0d3a8"/>' : '<ellipse cx="0" cy="4" rx="13" ry="7" fill="#e6cd93"/><ellipse cx="0" cy="3.500" rx="10.500" ry="5" fill="#86cbe8"/><path d="M-5 3h4M1 5h4" stroke="#fff" stroke-width="1.3" stroke-linecap="round"/>');
            g.appendChild(pr);
          });
        }
        if (enc && !an.length) {   // an empty pen: a paw print in its middle cell says 'ready for an animal'
          var pw = upright(sv('g', { class: 'wh-empty', 'clip-path': 'url(#' + cellClip(cc[0].k) + ')' }), cc[0].x, cc[0].y), tt = sv('title', {}); tt.textContent = 'Empty enclosure: ready for an animal'; pw.appendChild(tt);
          [[0, 4, 6, 5], [-7, -3, 2.6, 3], [-2.5, -7.5, 2.6, 3], [2.5, -7.5, 2.6, 3], [7, -3, 2.6, 3]].forEach(function (q) { pw.appendChild(sv('ellipse', { cx: cc[0].x + q[0], cy: cc[0].y + q[1], rx: q[2], ry: q[3], fill: 'rgba(255,255,255,.95)' })); });
          g.appendChild(pw);
        }
      }
      s.appendChild(g);
    });
    return s;
  }

  // ------------------------------------------------------------------ panels
  function tracks(G, seat, compact) {
    var p = G.pl[seat], box = el('div', compact ? 'wh-strip' : 'wh-tracks'), pre = 'G.pl[' + seat + '].';
    if (!compact) {
      var race = el('div', 'wh-race');
      var gap = -WH.vp(G, seat);
      var pts = p.appeal + 2 * Math.min(p.cons, 10) + 3 * Math.max(p.cons - 10, 0);
      race.appendChild(el('div', 'wh-rt', G.roundLim ? 'Your points: ' + pts : gap > 0 ? gap + ' points to the finish line' : 'Finish line reached'));
      var bar = el('div', 'wh-bar'), a = el('i', 'wh-bar-a'), c = el('i', 'wh-bar-c');
      var tot = p.meet || 114; a.style.width = Math.min(100, p.appeal / tot * 100) + '%'; c.style.width = Math.min(100, (2 * Math.min(p.cons, 10) + 3 * Math.max(p.cons - 10, 0)) / tot * 100) + '%';
      bar.appendChild(a); bar.appendChild(c); race.appendChild(bar);
      race.appendChild(el('div', 'wh-rnote', G.roundLim ? 'Points = appeal + conservation points. Most points after round ' + G.roundLim + ' wins.' : 'Appeal grows right, conservation left. The game ends when they meet.'));
      box.appendChild(race);
    }
    box.appendChild(stat('appeal', p.appeal, compact ? '' : 'Appeal', pre + 'appeal'));
    box.appendChild(stat('cons', p.cons, compact ? '' : 'Conservation', pre + 'cons'));
    box.appendChild(stat('money', p.money, compact ? '' : 'Money', pre + 'money'));
    box.appendChild(stat('rep', p.rep, compact ? '' : 'Reputation', pre + 'rep'));
    box.appendChild(stat('x', p.x, compact ? '' : 'X-tokens', pre + 'x'));
    if (!compact) box.appendChild(stat('worker', p.wFree + '/' + p.wTotal, 'Helpers free'));
    if (G.brkMax) box.appendChild(stat('brk', G.brk + '/' + G.brkMax, compact ? '' : 'Break track'));
    return box;
  }
  /* HUD: money, appeal, conservation as three big icon + number chips, and a slim break meter (income comes when it fills) */
  function hud(G, seat) {
    var p = G.pl[seat], h = el('div', 'wh-hud'), pre = 'G.pl[' + seat + '].';
    [['money', p.money, 'Money'], ['appeal', p.appeal, 'Appeal'], ['cons', p.cons, 'Conservation']].forEach(function (x) {
      var b = el('div', 'wh-hs wh-s-' + x[0]); b.setAttribute('role', 'img'); b.setAttribute('aria-label', x[2] + ' ' + x[1]);
      var u = WHART.url('hud-' + x[0]);   /* hud-money / hud-appeal / hud-cons slots; drawn icon until a file is dropped */
      if (u) { var im = el('img', 'wh-hsi'); im.src = u; im.alt = ''; im.style.objectFit = 'contain'; b.appendChild(im); } else b.appendChild(ic(x[0], 'wh-hsi'));
      var v = el('b', 'wh-sv', String(x[1])); v.setAttribute('data-engine', pre + (x[0] === 'cons' ? 'cons' : x[0])); b.appendChild(v);
      b.appendChild(el('small', '', x[2]));
      h.appendChild(b);
    });
    if (G.brkMax) {
      var m = el('div', 'wh-brk wh-s-brk'); m.setAttribute('aria-label', 'Break track ' + G.brk + ' of ' + G.brkMax + ': income when it fills');
      var f = el('i'); f.style.width = Math.min(100, G.brk / G.brkMax * 100) + '%'; m.appendChild(f);
      m.appendChild(el('span', '', 'Break ' + G.brk + '/' + G.brkMax)); h.appendChild(m);
    }
    return h;
  }
  function opp(G, s) {
    var p = G.pl[s], b = el('button', 'wh-opp'); b.type = 'button'; b.setAttribute('data-opp', s);
    b.appendChild(el('b', '', (G.seats[s] && G.seats[s].name) || 'Rival'));
    var r = el('span', 'wh-oppst'); r.appendChild(stat('appeal', p.appeal)); r.appendChild(stat('cons', p.cons)); r.appendChild(stat('money', p.money)); b.appendChild(r);
    b.appendChild(el('small', '', 'Tap to see their zoo'));
    return b;
  }
  function acts(G, seat, P) {
    var p = G.pl[seat], row = el('div', 'wh-actrow'), lit = P.acts || {};
    p.slots.forEach(function (a, i) {
      if (P.dock && P.selAct && P.selAct !== a) return;   // phone: once picked, only the chosen card stays (tap it to change)
      var b = el('button', 'wh-act' + (lit[a] ? ' wh-ok' : '') + (P.selAct === a ? ' wh-sel' : '')); b.type = 'button'; b.setAttribute('data-act', a);
      if (lit[a]) b.setAttribute('data-legal', '1');
      var u = WHART.url(ACTIMG[a]); if (u) { var im = el('img'); im.src = u; im.alt = ''; b.appendChild(im); }
      b.appendChild(el('span', 'wh-astr', String(i + 1)));
      b.appendChild(el('span', 'wh-aname', a === 'assoc' ? 'Asso\u00ADciation' : actName(a)));
      if (p.up && p.up[a]) b.appendChild(el('span', 'wh-aup', 'Up'));
      var pv = P.apv && P.apv.acts[a] && lit[a] && !P.selAct ? P.apv.acts[a] : null;
      if (pv) {   // the best this card can do right now, before you pick it
        var q = el('span', 'wh-apv' + (pv.key ? '' : ' wh-apv0')); q.appendChild(el('b', '', pv.label)); if (pv.gains.length) q.appendChild(el('em', '', pv.gains[0])); b.appendChild(q);
        if (P.apv.best === a) { b.classList.add('wh-best'); b.appendChild(el('span', 'wh-abest', 'Best')); }
      }
      if (P.locked && P.locked.indexOf(a) >= 0) { b.classList.add('wh-locked'); var lk = el('span', 'wh-alock'); lk.appendChild(ic('lock')); lk.appendChild(el('span', '', lockWhy(a, true))); b.appendChild(lk); }
      if (P.dock && P.selAct === a) { row.classList.add('wh-actone'); b.appendChild(el('span', 'wh-achg', 'Change')); }
      b.setAttribute('aria-label', (P.dock && P.selAct === a ? 'Change action. ' : '') + actName(a) + ', strength ' + (i + 1) + (p.up && p.up[a] ? ', upgraded' : '') + (P.locked && P.locked.indexOf(a) >= 0 ? ', locked: ' + lockWhy(a, false) : '') + (pv ? '. Best now: ' + pv.label + (pv.gains[0] ? ', ' + pv.gains[0] : '') + (P.apv.best === a ? ' (recommended)' : '') : ''));
      row.appendChild(b);
    });
    return row;
  }
  var LOCKAT = { cards: 4, assoc: 5, sponsors: 6 };
  function lockWhy(a, short) {
    if (window.WHJ && WHJ.lockWhy) { var j = WHJ.lockWhy(a, short); if (j) return j; }
    var n = LOCKAT[a] || 4; return short ? 'Lesson ' + n : actName(a) + ' unlocks in lesson ' + n + '.'; }
  function hand(G, seat, P) {
    var p = G.pl[seat], row = el('div', 'wh-handrow'), lit = P.hand || {};
    if (P.showDisp) return disp(G, P, true);
    if (!p.hand.length) row.appendChild(el('div', 'wh-emptyhand', 'No cards in hand. The Cards action draws more.'));
    (P.only || p.hand.slice().sort(function (x, y) { return (lit[y] ? 1 : 0) - (lit[x] ? 1 : 0); })).forEach(function (id) {   // playable cards first
      var c = card(id, { G: G, seat: seat, tag: 'button', dock: P.dock }); c.type = 'button';
      var kp = P.kept && P.kept.indexOf(id) >= 0;
      if (lit[id] && !kp) { c.classList.add('wh-ok'); c.setAttribute('data-legal', '1'); }
      if (kp) c.classList.add(P.pickDrop ? 'wh-dropk' : 'wh-kept');
      if (P.selCard === id) c.classList.add('wh-sel');
      if (P.dimOthers && !lit[id]) c.classList.add('wh-dim');
      c.setAttribute('data-hand', id);
      row.appendChild(c);
    });
    return row;
  }
  function disp(G, P, inHand) {
    var row = el('div', inHand ? 'wh-handrow wh-disprow' : 'wh-dispgrid'), lit = P.disp || {};
    if (inHand) row.appendChild(el('div', 'wh-dhead', 'Display: tap a lit card'));
    G.disp.forEach(function (id, i) {
      if (!id) return;
      var c = card(id, { G: G, tag: 'button', mini: !inHand, dock: inHand && P.dock }); c.type = 'button'; c.setAttribute('data-disp', i);
      c.appendChild(el('span', 'wh-folder', 'Slot ' + (i + 1)));
      if (lit[i] != null) { c.classList.add('wh-ok'); c.setAttribute('data-legal', '1'); }
      if (P.selDisp === i) c.classList.add('wh-sel');
      row.appendChild(c);
    });
    return row;
  }
  function rail(P) {
    var r = el('ol', 'wh-steps'), steps = ['Pick action', 'Choose', 'Confirm', 'Rival'];
    steps.forEach(function (s, i) { var li = el('li', (P.step === i ? 'on' : P.step > i ? 'done' : ''), s); r.appendChild(li); });
    return r;
  }
  // plain words for any legal move (used by choice lists, banners, tests)
  function describe(G, mv) {
    var t = mv.t;
    switch (t) {
      case 'act': return 'Use ' + actName(mv.a) + (mv.x ? ' with ' + mv.x + ' X-token' + (mv.x > 1 ? 's' : '') : '');
      case 'xtok': return 'Skip ' + actName(mv.a) + ': take 1 X-token';
      case 'keep': return 'Keep ' + nm(mv.c);
      case 'animal': return 'Place ' + nm(mv.c) + (mv.put ? ', shared by ' + mv.put.length + ' tanks' : '');
      case 'build': return 'Build ' + bldName(mv.b);
      case 'draw': return 'Draw from the deck';
      case 'pick': return 'Take from the display';
      case 'snap': return 'Take ' + nm(G.disp[mv.i]) + ' from the display';
      case 'take': return mv.from === 'deck' ? 'Take a card from the deck' : 'Take ' + nm(G.disp[mv.from]);
      case 'drop': return 'Discard ' + nm(mv.c);
      case 'sponsor': return 'Play ' + nm(mv.c);
      case 'sbreak': { var sb = G.pend[G.pend.length - 1]; return 'Take ' + (WH.sbreakPay(G.pl[sb.seat], sb) + (G.pl[sb.seat].fund || 0)) + ' money instead (break track moves)'; }
      case 'done': return 'Finish this action';
      case 'skip': return 'Skip';
      case 'stop': return 'Stop';
      case 'alt': { var al = D.wing.alts.filter(function (a) { return a.id === mv.c; })[0]; return D.wing.altName[al.kind] + ', ' + al.name + ': ' + al.text; }
      case 'pay': return mv.yes ? 'Pay 2 money for 1 appeal' : 'Keep the money';
      case 'spCard': { var sc = G.pend[G.pend.length - 1]; return sc.alt === 4 ? 'Swap a sponsor' : sc.side === 2 ? 'Sell card: 4 money' : 'Sell sponsor: 4 money'; }
      case 'spTrade': return { money: '1 X: 5 money', x: '5 money: 1 X', repx: '1 X: 1 rep', repm: '5 money: 1 rep' }[mv.o];
      case 'assocGo': return 'Skip the task and take another action';
      case 'assocDraw': return 'Take a card instead of donating';
      case 'spLess': return 'Discard: sponsor level -2';
      case 'shift': { var mb = G.pl[WH.toMove(G)].bld[mv.i]; return 'Move the ' + bldName(mb.type); }
      case 'grow': return 'Enlarge the enclosure';
      case 'cheer': return 'Take 2 appeal';
      case 'task':
        if (mv.help) { var bare = Object.assign({}, mv); delete bare.help; return describe(G, bare) + ' with 1 more helper'; }
        if (mv.k === 'hire') return 'Wake a new helper';
        if (mv.k === 'rep') return 'Gain reputation';
        if (mv.k === 'zoo') return 'Partner zoo: ' + iconName(mv.c);
        if (mv.k === 'uni') return 'University: ' + (unis(mv.u));
        if (mv.k === 'proj') return 'Support ' + nm(mv.p) + (mv.slot != null ? ' (level ' + (mv.slot + 1) + ')' : '') + (mv.animal ? ' with ' + nm(mv.animal) : '');
        return 'Association task';
      case 'donate': return 'Donate to conservation';
      case 'upgrade': return 'Upgrade ' + actName(mv.a);
      case 'choose': return chooseName(mv.o);
      case 'tile': return 'Bonus tile: ' + chooseName(mv.o);
      case 'left': { var lp = G.pl[WH.toMove(G)], lc = lp && lp.left[mv.i]; return 'Take marker ' + (mv.i + 1) + (lc ? ': ' + chooseName(lc) + '' : ''); }
      case 'animRep': return mv.yes ? 'Yes, gain reputation' : 'No';
      case 'extra': return 'Extra ' + actName(mv.a) + ' action' + plusX(mv);
      case 'slot': return (G.pend[G.pend.length - 1].cost ? 'Pay ' + G.pend[G.pend.length - 1].cost + ' money: ' : '') + 'Move ' + actName(mv.a) + ' to slot ' + mv.to;
      case 'tok': return 'Token on ' + actName(mv.a);
      case 'mult': return 'Multiplier on ' + actName(mv.a);
      case 'zoo': return 'Partner zoo: ' + iconName(mv.c);
      case 'uni': return 'University: ' + unis(mv.u);
      case 'dropFinal': return 'Drop ' + nm(mv.f) + ': ' + WH.API.FINAL[mv.f].text;
      case 'keepFinal': return 'Keep final card ' + nm(mv.f);
      case 'tuck': return 'Tuck ' + nm(mv.c);
      case 'sell': return 'Sell ' + nm(mv.c);
      case 'dock': return 'Sell ' + nm(mv.c) + ' for 3 money';
      case 'keepOf': return 'Keep ' + nm(mv.c);
      case 'digDisp': return 'Throw away ' + nm(G.disp[mv.i]) + ' and refill the display';
      case 'digHand': return 'Swap ' + nm(mv.c) + ' for a new card';
      case 'moveIn': return 'Move in ' + nm(mv.c);
      case 'assert': return 'Claim ' + nm(mv.p);
      case 'trance': return 'Copy ' + ((G.seats[mv.who] && G.seats[mv.who].name) || 'rival') + "'s " + actName(mv.a) + plusX(mv);
      case 'pilf': return 'Give ' + mv.give;
      case 'target': return 'Take from ' + ((G.seats[mv.who] && G.seats[mv.who].name) || 'rival');
      case 'twist': { var tw = WH.API.twistOf(mv.o); return actName(tw.a) + ': ' + tw.name + '. ' + tw.text; }
      case 'again': return mv.yes ? 'Yes, do ' + actName(G.pend[G.pend.length - 1].a) + ' again' : 'No, once is enough';
      case 'drive': return 'Push ' + actName(mv.a) + plusX(mv);
      case 'driveX': return 'Push ' + actName(mv.a) + ' (X-token)';
      case 'waza': return mv.o === 'small' ? 'Small animals' : 'Large animals';
      case 'mark': return 'Mark ' + nm(G.disp[mv.i]);
      case 'shark': return 'Throw away ' + nm(G.disp[mv.i]);
      case 'cut': { var cb = G.pl[WH.toMove(G)].bld[mv.i]; return 'Remove the empty ' + bldName(cb.type); }
      case 'glide': return 'Discard ' + nm(mv.c);
      case 'glideGain': return mv.o === 'rep' ? '1 reputation' : mv.o === 'appeal' ? '2 appeal' : 'A free kiosk or pavilion';
      case 'trade': return mv.o === 'money' ? '1 X-token for 5 money' : '5 money for 1 X-token';
      case 'symb': var sy = WH.CARD[mv.c]; return nm(mv.c) + ': ' + (sy.says ? sy.says[mv.i] : sy.text);   // only the ability this button uses
      case 'dive': return mv.c ? 'Retire ' + nm(mv.c) + ': 1 conservation' : 'Dive: 3 cards, keep 1 sponsor';
      case 'horse': return 'Take ' + nm(mv.c);
      default: return WH_PUI.describe(G, mv);
    }
  }
  function plusX(mv) { return mv.x ? ' with ' + mv.x + ' X-token' + (mv.x > 1 ? 's' : '') : ''; }
  function unis(u) { var x = (D.unis || []).concat(D.sea.schools).filter(function (q) { return q.id === u; })[0]; return x ? x.name : u; }
  function chooseName(o) {
    var M = { m5: '+5 money', m10: '+10 money', enc3: 'Free size 3 enclosure', card3: 'Draw 3 cards', x: '+1 X-token', rep: '+1 reputation', rep2: '+2 reputation', x3: '+3 X-tokens', card: 'Draw a card', worker: 'Wake a helper', tileOrMoney: 'Bonus tile or money', upgrade: 'Upgrade an action card', cp1: '+1 conservation', cp2: '+2 conservation', kiosk: 'Free kiosk', mult: 'Double token', uni: 'Free university', zoo: 'Free partner zoo', house: 'Free reptile house or aviary' };
    if (/^(k(work|cond3?|icon|slot|spon)|gear|pocket|goal|a1|stalls3|adapt[13]|store|shift|mark|shark|scav3|wave)$/.test(o)) return BONUS[o][1] + ': ' + BONUS[o][2];
    if (BONUS[o] && INCOME.test(o)) return BONUS[o][1] + ', now and at every break';
    if (!M[o] && BONUS[o]) return BONUS[o][1];
    return M[o] || String(o);
  }
  function logLine(G, e) {
    var who = (G.seats[e.seat] && G.seats[e.seat].name) || 'Seat ' + (e.seat + 1);
    if (e.what === 'game over') return 'The game is over.';
    var what = String(e.what).replace(/\b(kiosk|pavilion|enc[1-5]|petting|reptile|aviary|tank[25])\b/g, function (m) { return bldName(m); });
    what = what.replace(/\((afr|ame|asi|aus|eur)\)/g, function (m, k) { return ({ afr: 'Africa', ame: 'Americas', asi: 'Asia', aus: 'Oceania', eur: 'Europe' })[k]; }).replace(/\bu([1-3])\b/g, 'university $1');
    if (who === 'You') what = what.replace(/^([a-z]+?)(e?s)\b/, function (m, a, b) { return /(ss|sh|ch|x)$/.test(a) && b === 'es' ? a : a + (b === 'es' ? 'e' : ''); });
    return who + ' ' + what + (e.why ? ' (' + e.why + ')' : '');
  }
  return { projLines: projLines, UPWORDS: UPWORDS, el: el, iconName: iconName, BONUS: BONUS, MAPTX: MAPTX, bonusG: bonusG, homeName: homeName, reqChips: reqChips, card: card, map: map, tracks: tracks, hud: hud, opp: opp, acts: acts, hand: hand, disp: disp, rail: rail, describe: describe, logLine: logLine, mapInfo: mapInfo, mapPreview: mapPreview, lockWhy: lockWhy, nm: nm, actName: actName, bldName: bldName, ic: ic, IC: IC, stat: stat };
})();
if (typeof module !== 'undefined') module.exports = WHR;
