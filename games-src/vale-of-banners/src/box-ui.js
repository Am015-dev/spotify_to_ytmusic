/* Vale of Banners page, add-on boxes: the add-ons page, the strip under the estate (road, crests, target), the orchard, the paper steward's cards, the questions they ask.
   ui.js calls in here; every rule stays in engine.js. Nothing here shows while no box is on. */
function bx(id) { return !!(G && G.box && G.box[id]); }
function anyBox() { return !!(G && G.box && Object.keys(G.box).length); }
var GPIC = { bld: 'tile-bld-inn-v2', kmc: 'tile-mine-v2', ps: 'tile-barge-v2', hall: 'tile-bld-hall-v2', load: 'goods-1', sell: 'goods-3', lane: 'tile-back', dbl: 'fruit-1', sil: 'token-silver' };
function gainPic(g) {   /* a reward as a small picture; its words stand beside it or in its card */
  if (g === 'wk') return h('i.gpic', { html: MEEPLE }); if (g === 'die') return h('i.gpic.gd', { text: '?' }); if (g === 'white') return h('i.gpic.gd.w', { text: G ? G.white : '' }); if (g === 'vp') return h('i.gpic.gv', { text: '+4' });
  return h('i.gpic' + (g === 'sell' ? '.sold' : ''), { style: 'background-image:' + picUrl(GPIC[g]) });
}
function crestEl(no, sz) { return h('i.crst', { style: 'width:' + sz + 'px;height:' + sz + 'px;background-image:' + picUrl('crest-' + no) }); }
function crestCard(no, acts, note) { var c = VB.CRESTS[no]; card(c[1], [h('div.tbig', {}, [crestEl(no, 104), h('div', {}, [h('h2', { text: c[1] }), h('p', { text: 'Crest, ' + c[0] + ' points at the end' })])]), h('p', { text: c[2] }), h('p.tip', { text: note || 'It costs 1 silver at the end of every season.' })], acts); }

/* ---------------- the add-ons page ----------------
   Every add-on that joins the game is on until the player turns it off (key vob_extras; the old vob_boxes meant "off by default" and is not read).
   New estates (x1, x3, x4, x7) are then in the choice of the estate; the team estate, the lone steward and the paper steward (WAYS) are chosen with the players. */
var BOXSET = null, WAYS = ['x9', 'x10', 'x14'], MIX = VB.BOXES.map(function (b) { return b.id; }).filter(function (id) { return WAYS.indexOf(id) < 0; });
try { BOXSET = JSON.parse(localStorage.getItem('vob_extras')); } catch (e) { } if (!BOXSET) boxAll(1);
/* a device whose saved choice came before the third collection: that box is on once, unless no add-on was on at all. The marker makes it a one-time step; after it the player's choice counts */
try { if (!localStorage.getItem('vob_x12')) { if (BOXSET && MIX.some(function (id) { return BOXSET[id] || BOXSET['p' + id]; })) { BOXSET.x12 = 1; boxSave(); } localStorage.setItem('vob_x12', '1'); } } catch (e) { }
function boxAll(on) { var o = BOXSET || {}; MIX.forEach(function (id) { var k = BOXSET ? boxKey(id) : id; if (on) o[k] = 1; else delete o[k]; }); BOXSET = o; }
/* crests and the orchard bring the paper steward 30 points each (tools/mix-balance.js: the hint wins 3 to 5 % instead of 30 %): beside him they have a switch of their own, off until chosen */
function boxKey(id) { return boxWay() === 'x14' && /^x1[13]$/.test(id) ? 'p' + id : id; }
function boxWay() { return SET.n === 1 ? SET.alone : SET.n < 4 ? SET.stew ? 'x14' : '' : SET.teams === 2 ? 'x9' : ''; }
function boxDeal() { var d = SET.deal; return boxWay() === 'x9' || boxWay() === 'x10' || d !== 'any' && !BOXSET[d] ? '' : d; }
function boxOn(deal) {   /* the add-ons of the next game */
  var b = Object.assign({}, BOXSET), w = boxWay(), d = deal || boxDeal(); WAYS.forEach(function (id) { delete b[id]; }); if (w) b[w] = 1;
  if (w === 'x14') { delete b.x6; ['x11', 'x13'].forEach(function (id) { if (BOXSET[boxKey(id)]) b[id] = 1; else delete b[id]; }); } if (d !== 'x1') delete b.x1; if (d !== 'x4') delete b.x4; return VB.boxClean(b, SET.n);
}
function boxNames(b) { return VB.BOXES.filter(function (x) { return b[x.id]; }).map(function (x) { return x.name; }); }
function boxList() { var no = boxOn(); return MIX.filter(function (id) { return BOXSET[boxKey(id)] && !VB.boxNo(id, no, SET.n); }); }
function boxLine() { var n = boxList().length; return n ? 'With ' + (n === MIX.length ? 'all ' : '') + n + ' add-on' + (n > 1 ? 's' : '') : 'Base box only'; }
function boxSave() { try { localStorage.setItem('vob_extras', JSON.stringify(BOXSET)); } catch (e) { } }
function boxMix() { return G && G.box && $('#start').hidden ? G.box : Object.assign({ x9: 1, x10: 1, x14: 1, page: 1 }, BOXSET); }   /* what the rules book speaks of: the game on the table, or what can be chosen */
function wayOpts(L, again) {   /* the small choices of the way to play */
  var id = boxWay(), b = VB.BOXBY[id]; if (!b) return;
  var pick = function (label, key, opts, def) { var s = h('div.seg'); opts.forEach(function (o) { var on = (BOXSET[key] == null ? def : BOXSET[key]) === o[0]; s.appendChild(h('button' + (on ? '.on' : ''), { type: 'button', text: o[1], 'aria-pressed': on ? 'true' : 'false', onclick: function () { BOXSET[key] = o[0]; boxSave(); again(); } })); }); L.appendChild(h('div.srow', {}, [h('span', { text: label }), s])); };
  if (id === 'x10') pick('First target', 'x10t', [[30, '30, easier'], [50, '50'], [70, '70, harder']], 30);
  if (id === 'x14') pick('How good is it?', 'x14p', [[0, 'Gentle'], [1, 'Middle'], [2, 'Heavy']], 0);
}
function showBoxes() {
  var st = $('#start'), at = st.querySelector('.boxlist') ? st.querySelector('.boxlist').scrollTop : 0; st.innerHTML = ''; var c = h('div.tcard.boxc'), L = h('div.boxlist'), N = boxList(), now = boxOn(), w = boxWay();
  c.appendChild(h('h1', { text: 'Add-ons' })); c.appendChild(h('p.tip', { id: 'bxLine', text: N.length ? 'With ' + N.length + ': ' + N.map(function (id) { return VB.BOXBY[id].name; }).join(', ') + '.' : 'Base box only.' }));
  var two = function (id, text, on, fn) { return h('button' + (on ? '.on' : ''), { type: 'button', id: id, text: text, 'aria-pressed': on ? 'true' : 'false', onclick: function () { fn(); boxSave(); showBoxes(); } }); }, full = MIX.every(function (id) { return BOXSET[boxKey(id)]; }), none = !MIX.some(function (id) { return BOXSET[boxKey(id)]; });
  c.appendChild(h('div.srow.bxtwo', {}, [h('div.seg', {}, [two('bxOff', 'Base box only', none, function () { boxAll(0); }), two('bxAll', 'All add-ons', full, function () { boxAll(1); })])]));
  function sw(id, name, line, no, sub) {
    var k = boxKey(id), on = !!BOXSET[k] && !no; return h('button.boxr' + (on ? '.on' : '') + (sub ? '.sub' : ''), { type: 'button', id: 'bx-' + id, 'data-box': id, role: 'switch', 'aria-checked': on ? 'true' : 'false', disabled: no ? '' : null, onclick: function () { if (BOXSET[k]) delete BOXSET[k]; else BOXSET[k] = 1; boxSave(); showBoxes(); } },
      [h('span', {}, [h('b', { text: name }), h('span', { text: no || line })]), h('i.sw2', { 'aria-hidden': 'true' })]);
  }
  if (w) (VB.BOXBY[w].opts || []).forEach(function (q) { L.appendChild(sw(q.id, VB.BOXBY[w].name + ': ' + q.name.toLowerCase(), q.line, '')); });
  MIX.forEach(function (id) {
    var b = VB.BOXBY[id], no = VB.boxNo(id, now, SET.n); L.appendChild(sw(id, b.name, boxKey(id) === id ? b.line : 'Makes the paper steward much harder to beat.', no)); if (no || !BOXSET[boxKey(id)]) return;
    (b.opts || []).forEach(function (q) { L.appendChild(sw(q.id, q.name, q.line, '', 1)); });
  });
  c.appendChild(L); c.appendChild(h('button.btn.big', { type: 'button', id: 'bxOk', text: 'Done', onclick: showSetup })); st.appendChild(c); L.scrollTop = at;
}

/* ---------------- the strip: road, crests, target, small deals ---------------- */
function boxRowOn() { return bx('x8') || bx('x10') || bx('x11') || bx('x13') || bx('x1o') || bx('x2') || bx('x14'); }
function renderBoxRow() {
  var r = $('#boxrow'), s = shownSeat(), p = G.P[s], mine = s === UI.view, on = boxRowOn(); $('#dock').classList.toggle('hasbox', on); r.innerHTML = ''; if (!on) return;
  var mt = mine && myTurn(), M = mt ? legalNow() : [], has = function (k) { return M.some(function (m) { return m.k === k; }); };
  if (p.road) {
    var N = VB.roadNext(p), wide = sideOn(), all = p.road.length * 3, more = bx('x11') || bx('x13'), few = wide ? (more ? 7 : 9) : L.row ? (more ? 3 : 5) : (more ? 2 : 3), from = Math.max(0, Math.min(p.roadN, all - few)), to = Math.min(all, from + few), w = h('button.road8', { type: 'button', id: 'roadB', 'aria-label': "Pedlar's road, " + p.roadN + ' of ' + all + ' spaces full. Tap to read it', onclick: function () { roadCard(s); } });
    for (var i = from; i < to; i++) w.appendChild(roadSpace(p, i, s));
    if (to < all) w.appendChild(h('span.more', { text: '+' + (all - to) })); if (!N.length) w.appendChild(h('span.more', { text: 'full' })); r.appendChild(w);
  }
  if (bx('x10') && p.target) r.appendChild(h('button.chip10', { type: 'button', id: 'targetB', title: 'Target', onclick: function () { lineSay('At ' + p.target + ' points: back to 0, and a free action.'); } }, [h('b', { text: p.vp + ' of ' + p.target }), h('span', { text: (p.laps || 0) + ' reached, ' + VB.estateFilled(p) + ' of 37 built' })]));
  if (p.cr) { var ids = Object.keys(p.cr); if (ids.length) r.appendChild(h('span.crs', {}, ids.map(function (no) { return h('button.crb', { type: 'button', 'aria-label': VB.CRESTS[no][1], onclick: function () { crestCard(+no, []); } }, [crestEl(no, 38)]); }))); }
  if (bx('x13') && !p.stew && !L.orchBeside) { var lt = mt && (litBy('otake').length || litBy('oplace').length || UI.die === 's' && M.some(function (m) { return m.k === 'buy' && /^o/.test(m.slot); })); r.appendChild(h('button.btn.obtn' + (lt ? '.glow' : ''), { type: 'button', id: 'orchB', 'aria-pressed': orchOpen() ? 'true' : 'false', text: orchOpen() ? 'Estate' : 'Orchard', onclick: function () { UI.orch = !orchOpen(); UI.orchAt = G.seq; if (!UI.orch && UI.sel != null) UI.sel = null; render(); } })); }
  if (has('wk')) r.appendChild(h('button.btn.sbtn', { type: 'button', id: 'wkB', text: '1 silver: 2 workers', onclick: function () { doMove({ k: 'wk' }); } }));
  if (has('copy') && !pend()) r.appendChild(h('button.btn.sbtn', { type: 'button', id: 'copyB', text: 'Borrow lore', onclick: function () { var q = askList({ t: 'copy' }, p); card(q.title, [h('h2', { text: q.title }), h('p', { text: q.text })], q.opts.map(function (o) { return { label: o[0], fn: function () { doMove(o[1]); } }; })); document.querySelectorAll('#tv .acts .btn').forEach(function (e, i) { if (q.opts[i]) e.setAttribute('data-ask', JSON.stringify(q.opts[i][1])); }); } }));
  if (has('fetch')) r.appendChild(h('button.btn.sbtn', { type: 'button', id: 'fetchB', text: 'Fetch a keep', onclick: function () { card('Fetch a keep', [h('h2', { text: 'Fetch a keep' }), h('p', { text: 'A keep nobody took comes into your storage. It costs both dice and 5 points.' })], [{ label: 'Fetch it', fn: function () { doMove({ k: 'fetch' }); } }]); } }));
  if (!r.firstChild) r.appendChild(h('span.tip', { text: bx('x11') ? 'No crest yet. Doubles fetch one.' : boxNames(G.box).join(', ') }));
}
function roadSpace(p, i, s) {
  var x = VB.ROAD[p.road[Math.floor(i / 3)]][i % 3], g = p.roadG && p.roadG[i], next = i === p.roadN;
  return h('span.rsp' + (g ? '.full' : next ? '.next' : '') + (i % 3 === 2 ? '.last' : ''), { id: pid(s, 'rd-' + i) }, [h('b', { text: x[0] }), g ? crateEl(g) : gainPic(x[1])]);
}
function roadCard(s) {
  var p = G.P[s], w = h('div.roadbig'); p.road.forEach(function (t, k) {
    var open = s === UI.view && bx('x8o') && !p.roadN && !p.roadSet && myTurn();
    w.appendChild(h('div.roadt', {}, [open && k ? h('button.step', { type: 'button', text: '\u2190', 'aria-label': 'Move this tile to the left', onclick: function () { VB.setRoad(G, s, k, k - 1); save(); render(); roadCard(s); } }) : null].concat(VB.ROAD[t].map(function (x, i) { var n = k * 3 + i, g = p.roadG && p.roadG[n]; return h('div.roadl' + (g ? '.full' : n === p.roadN ? '.next' : ''), {}, [h('b', { text: x[0] }), g ? crateEl(g) : gainPic(x[1]), h('span', { text: VB.GAIN[x[1]] + (g ? ', done' : '') })]); })))); });
  card("Pedlar's road", [h('h2', { text: s === UI.view ? "Your pedlar's road" : G.seats[s].name + "'s road" }), h('p', { text: 'Sold crates go here one by one. The same number as the space pays its reward.' }), w], []);
}

function riverSvg(M, S, W, HH) {   /* alone: the river that joins all landings, from the nearest one to the next; on the harder land one stream from each landing to each shore it reaches */
  var svg = function (d) { return '<svg class="rivr" width="' + W + '" height="' + HH + '" aria-hidden="true"><path d="' + d + '" stroke="#235f82" stroke-width="' + S * (M.links ? .45 : .95) + '"/><path d="' + d + '" stroke="#4fa3c7" stroke-width="' + S * (M.links ? .28 : .7) + '"/></svg>'; };
  if (M.links) return svg(M.links.map(function (l) { var a = cellXY(M.CELLS[l[0]], S, W, HH), b = cellXY(M.CELLS[l[1]], S, W, HH); return 'M' + a.x + ' ' + a.y + 'Q' + (a.x + b.x) / 2 + ' ' + ((a.y + b.y) / 2 + S * .7) + ' ' + b.x + ' ' + b.y; }).join(''));
  var L = M.river.map(function (c) { return cellXY(M.CELLS[c], S, W, HH); }), at = L.splice(0, 1)[0], d = 'M' + at.x + ' -9L' + at.x + ' ' + at.y; while (L.length) { L.sort(function (a, b) { return Math.hypot(a.x - at.x, a.y - at.y) - Math.hypot(b.x - at.x, b.y - at.y); }); var n = L.shift(); d += 'Q' + (at.x + n.x) / 2 + ' ' + ((at.y + n.y) / 2 + S * .8) + ' ' + n.x + ' ' + n.y; at = n; } d += 'L' + (W + 9) + ' ' + (at.y + S);
  return svg(d);
}

/* ---------------- the orchard: row, store, terraces ---------------- */
function orchOpen() { var t = UI.sel != null && me().store[UI.sel], q = myTurn() && pend(); if (t) return t.t === 'dbl'; if (q && q.t === 'dbl') return true; if (q && UI.orchAt !== G.seq && /^(grab|hall|ship|store|lane|gift|late|night)$/.test(q.t)) return false; return !!UI.orch; }
function fruitEl(f, sz) { return h('i.fru', { style: 'background-image:' + picUrl('fruit-' + f) + ';background-color:' + VB.FRUITHEX[f] + '55;width:' + sz + 'px;height:' + sz + 'px', title: VB.FRUIT[f] }); }
function pairEl(t, sz) { return h('span.pairt', {}, [fruitEl(t.a, sz), fruitEl(t.b, sz)]); }
function renderOrchard() {
  var o = $('#orch'), show = bx('x13') && !dockSeat().stew && (L.orchBeside || orchOpen()); o.hidden = !show; $('#es').hidden = show && !L.orchBeside; o.innerHTML = ''; if (!show) return;
  var s = shownSeat(), p = G.P[s], W = L.ow, H = L.oh, mine = s === UI.view, mt = myTurn(), take = mine ? litBy('otake') : [], buy = mt && UI.die === 's' || mt && pend() && pend().t === 'lane' ? legalNow().filter(function (m) { return typeof m.slot === 'string' && m.slot[0] === 'o'; }) : [], pl = mine ? litBy('oplace') : [];
  o.style.cssText = 'left:' + L.ox + 'px;top:' + L.oy + 'px;width:' + W + 'px;height:' + H + 'px;--sc:' + VB.SEATCOL[s]; var top = h('div.orow'), fs = W < 420 ? 26 : 34;
  G.orow.forEach(function (t, k) { var gl = take.some(function (m) { return m.slot === k; }); top.appendChild(h('button.otile' + (gl ? '.glow' : '') + (t ? '' : '.gone'), { type: 'button', id: 'or-' + k, 'aria-label': t ? VB.tileName(t) + ', number ' + VB.rowNums(G, k).join(' or ') : 'Taken', onclick: function () { tapRow(k); } }, [h('b', { text: VB.rowNums(G, k).join(' ') }), t ? pairEl(t, fs) : h('span.pairt.e', { style: 'height:' + fs + 'px' })])); });
  var sto = h('div.ostore', {}, [coin(), h('b', { text: VB.blackCost(p) })]); G.ostore.forEach(function (t, k) { var gl = buy.some(function (m) { return m.slot === 'o' + k; }); sto.appendChild(h('button.otile' + (gl ? '.glow' : '') + (t ? '' : '.gone'), { type: 'button', id: 'os-' + k, 'aria-label': t ? VB.tileName(t) + ' in the store' : 'Sold', onclick: function () { tapStorePair(k); } }, [t ? pairEl(t, fs) : h('span.pairt.e', { style: 'height:' + fs + 'px' })])); });
  var rowOf6 = G.orow.length === 6 || W < 360; o.appendChild(top); (rowOf6 ? o : top).appendChild(sto); if (rowOf6) o.classList.add('two'); else o.classList.remove('two');
  var hh = (rowOf6 ? 2 : 1) * (fs + 20) + 8, flat = W > (H - hh) * .95, foot = flat ? 6 : 34, S = flat ? Math.min((W - 10) / 10.6, (H - hh - foot) / 8.1) : Math.min((W - 12) / 8, (H - hh - foot) / 10.6), xm = W / 2, ym = hh + (H - hh - foot) / 2, turn = flat ? 30 : 0, svg = '',
    at = function (c) { return flat ? { x: xm + c.y * S * .866, y: ym + (2 - c.c) * S * 1.5 } : { x: xm + (c.c - 2) * S * 1.5, y: ym + c.y * S * .866 }; };   /* wide and low (phone): the lowest layer lies at the bottom */
  VB.TERR.forEach(function (x, i) {   /* a double space is one outline of two hexagons */
    var lay = VB.TERRLAYER.findIndex(function (l) { return l.indexOf(i) >= 0; }), a = at(VB.TCELL[x[1]]), b = at(VB.TCELL[x[2]]), hx = function (q, r) { return [0, 60, 120, 180, 240, 300].map(function (d) { return (q.x + r * Math.cos((d + turn) * Math.PI / 180)).toFixed(1) + ',' + (q.y + r * Math.sin((d + turn) * Math.PI / 180)).toFixed(1); }).join(' '); }, col = ['#d9c548', '#a7c25a', '#5f8f45', '#b39a3a'][lay], done = p.tsp[i];
    svg += '<g><polygon points="' + hx(a, S * .97) + '" fill="' + col + '"/><polygon points="' + hx(b, S * .97) + '" fill="' + col + '"/><line x1="' + a.x + '" y1="' + a.y + '" x2="' + b.x + '" y2="' + b.y + '" stroke="' + (done ? '#7a4f22' : col) + '" stroke-width="' + S * (done ? .5 : .95) + '"/></g>';
  });
  o.insertAdjacentHTML('beforeend', '<svg class="terr8" width="' + W + '" height="' + H + '" aria-hidden="true">' + svg + '</svg>');
  VB.TERR.forEach(function (x, i) {
    [1, 2].forEach(function (k) {
      var c = x[k], q = at(VB.TCELL[c]), gl = pl.some(function (m) { return m.sp === i; }), f = p.tr[c];
      o.appendChild(h('button.tsp' + (gl ? '.glow' : '') + (f != null ? '.full' : ''), { type: 'button', id: 'tc-' + c, 'data-sp': i, 'aria-label': f != null ? VB.FRUIT[f] : 'Terrace ' + x[0] + ': ' + VB.GAIN[x[k + 2]], style: 'left:' + q.x + 'px;top:' + q.y + 'px;width:' + S * 1.5 + 'px;height:' + S * 1.5 + 'px;--g:' + Math.round(S * .82) + 'px', onclick: function () { tapTerr(i, k - 1); } }, [f != null ? fruitEl(f, S * 1.3) : gainPic(x[k + 2])]));
    });
    var a = at(VB.TCELL[x[1]]), b = at(VB.TCELL[x[2]]); if (!p.tsp[i]) o.appendChild(h('b.tnum' + (pl.some(function (m) { return m.sp === i; }) ? '.glow' : ''), { text: x[0], style: 'left:' + (a.x + b.x) / 2 + 'px;top:' + (a.y + b.y) / 2 + 'px' }));
  });
  var A = VB.treeAreas(p), used = {}; o.appendChild(h('div.tbon' + (flat ? '.side' : ''), {}, [h('span', { text: 'Scores:' })].concat(p.tb.map(function (f) { var k = used[f] = (used[f] || 0) + 1, n = (A[f] || [])[k - 1] || 0; return h('span.tb1', { title: VB.FRUIT[f] }, [fruitEl(f, 26), h('b', { text: '+' + VB.TREEPTS[Math.min(13, n)] })]); }))));
}
function tapRow(k) {
  var t = G.orow[k]; if (!t) return lineSay('Taken. A new pair comes next season.'); var m = litBy('otake', function (x) { return x.slot === k; })[0]; if (m) { touch(); return doMove(m); }
  var M = myTurn() && !pend() ? legalNow().filter(function (x) { return x.k === 'otake' && x.slot === k; }) : []; treeCard(t, optionsFor(M, 'Take'), M.length ? null : 'A ' + VB.rowNums(G, k).join(' or a ') + ' takes it. It fills two places.');
}
function tapStorePair(k) {
  var t = G.ostore[k]; if (!t) return lineSay('Sold. A new pair comes next season.'); var m = myTurn() && legalNow().filter(function (x) { return x.slot === 'o' + k && (x.k === 'lane' || x.k === 'buy'); })[0];
  if (m && (m.k === 'lane' || UI.die === 's')) { touch(); return doMove(m); } treeCard(t, m ? [{ label: 'Buy for ' + VB.blackCost(me()) + ' silver', fn: function () { doMove(m); } }] : [], 'Silver buys here or in the back lane, once a turn.');
}
function treeCard(t, acts, note) { card(VB.tileName(t), [h('div.tbig', {}, [pairEl(t, 76), h('h2', { text: VB.tileName(t) })]), h('p', { text: VB.tileText(t) }), note ? h('p.tip', { text: note }) : null].filter(Boolean), acts); }
function tapTerr(sp, side) {
  var x = VB.TERR[sp], lg = litBy('oplace', function (m) { return m.sp === sp; }), p = dockSeat();
  if (lg.length) {
    var by = {}; lg.forEach(function (m) { var t = p.store[m.s], f = (m.rot ? [t.b, t.a] : [t.a, t.b]); by[f.join()] = by[f.join()] || { m: m, f: f }; }); var ks = Object.keys(by); touch(); if (ks.length === 1) return doMove(by[ks[0]].m);
    return card('Which way round?', [h('h2', { text: 'Which tree goes on this space?' }), h('p.tip', { text: 'The other one goes beside it.' })], ks.map(function (k) { return { label: VB.FRUIT[by[k].f[side]] + ', ' + VB.FRUIT[by[k].f[1 - side]].toLowerCase() + ' beside', fn: function () { doMove(by[k].m); } }; }));
  }
  if (p.tsp[sp]) return lineSay(VB.FRUIT[p.tr[x[side + 1]]] + '. Trees of one kind that touch score together.'); lineSay('A ' + x[0] + ' plants here: ' + VB.GAIN[x[3]].toLowerCase() + '; ' + VB.GAIN[x[4]].toLowerCase() + '.');
}

/* ---------------- the paper steward's table ---------------- */
function stewEl(p, small) {
  var S = p.stew, w = h('div.stew' + (small ? '.small' : '')), sz = small ? 34 : 52, cards = h('div.scards');
  S.cards.forEach(function (c, i) {
    if (!c) return; var C = VB.stewCard(c.no); cards.appendChild(h('div.scard' + ((G.white <= 4 ? 0 : 1) === i && S.cards[1] ? '.now' : ''), {}, [h('div.sch', {}, [h('span', { text: S.cards[1] ? i ? 'White 5-6' : 'White 1-4' : 'Its card' }), h('b', { text: '+' + C.pts[S.tier] })]),
      h('div.scs', {}, C.spaces.map(function (k, j) { var e = h('span.scsp', {}, [hexEl(c.on[j], { size: sz, col: k })]); if (j === C.sell && !c.on[j]) e.appendChild(h('i.ssell', { text: 'sells' })); if (C.trees.indexOf(j) >= 0 && !c.on[j]) e.appendChild(h('i.ssell.t', { text: 'tree' })); return e; }))]));
  });
  w.appendChild(cards);
  var res = VB.SKINDS.filter(function (k) { return S.res[k].length; }).map(function (k) { return VB.COLNAME[k] + (S.res[k].length > 1 ? ' x' + S.res[k].length : ''); }).concat(S.res.wild.length ? ['Turned tile' + (S.res.wild.length > 1 ? ' x' + S.res.wild.length : '')] : []);
  w.appendChild(h('div.srace', {}, VB.SKINDS.map(function (k) { return h('span.rc', {}, [swatch(k), h('b', { text: S.board[k].length }), h('span', { text: 'of ' + VB.SSPACES[k] })]); })));
  w.appendChild(h('p.tip', { text: 'In reserve: ' + (res.join(', ') || 'nothing') + '. ' + p.silver + ' silver.' + (G.crests && S.crests.length ? ' Crests: ' + S.crests.length + '.' : '') + (p.trees ? ' Pairs of trees: ' + p.trees + '.' : '') })); return w;
}

/* ---------------- questions of the boxes: a card with buttons, or things that light up ---------------- */
function lineOf(top, p) {
  return { white: 'White die, a ' + G.white + ': act now. Other numbers cost workers.', lane: 'Free: take a lit tile from the back lane' + (G.ostore ? ' or store.' : '.'), dbl: 'Free: take a lit pair of trees.', give: 'Pay with any 5 crates: touch them one by one.', swap: '5 crates buy a lit tile, face down. Or skip.', gift: 'Whole colour! ' + (UI.lay ? 'Now touch a lit space.' : 'Build a lit back-lane tile at once.'),
    late: 'Late Cart: ' + (UI.lay ? 'now touch a lit space.' : 'build a lit tile from a stall.'), night: 'Night Cart: ' + (UI.lay ? 'now touch a lit space.' : 'build a lit back-lane tile.') }[top.t];
}
function askList(top, p) {   /* {title, text, opts: [[label, move]]} */
  var M = legalNow(), of = function (k) { return M.filter(function (m) { return m.k === k; }); }, t;
  switch (top.t) {
    case 'where': t = p.store[p.store.length - 1]; return { title: 'Where does it go?', text: VB.tileName(t) + ': your own storage, or the one you share?', opts: [['Shared storage', { k: 'put', to: 1 }], ['My own', { k: 'put', to: 0 }]] };
    case 'copy': return { title: 'Borrowed Books', text: 'Whose lore works for you too?', opts: of('copy').map(function (m) { return [G.seats[m.p].name, m]; }) };
    case 'tbonus': return { title: 'A layer is full', text: 'Choose a fruit. It scores your largest area of it.', opts: of('tbonus').map(function (m) { var a = (VB.treeAreas(p)[m.id] || []), k = p.tb.filter(function (f) { return f === m.id; }).length; return [VB.FRUIT[m.id] + ', now ' + VB.TREEPTS[Math.min(13, a[k] || 0)], m]; }) };
    case 'pair': return { title: 'Two rewards', text: 'Which one first?', opts: top.L.map(function (g, i) { return [VB.GAIN[g], { k: 'gain', i: i }]; }) };
    case 'hoist': return { title: 'Hoist', text: 'Which building does its work now?', opts: of('use').map(function (m) { return [VB.BLD[m.b].name + ': ' + GIVES[m.b], m]; }) };
    case 'kind': return { title: 'Harbour Lord', text: 'All crates of one kind, from every stall:', opts: of('kind').map(function (m) { var n = 0; for (var d = 1; d <= 6; d++) n += G.goodsAt[d].filter(function (g) { return g === m.v; }).length; return [n + ' ' + VB.GOODS[m.v], m]; }) };
    case 'topup': t = of('vp')[0]; return t && { title: 'Close to the target', text: 'Pay ' + t.id + ' silver for the last ' + pl(t.id, 'point') + '? Then you get a free action.', opts: [['Pay ' + t.id + ' silver', t]] };
    case 'pay': t = VB.CRESTS[top.id]; return { title: 'Keep ' + t[1] + '?', text: t[2] + ' ' + t[0] + ' points at the end. You have ' + p.silver + ' silver.', opts: M.map(function (m) { return [m.k === 'drop' ? 'Give it away' : m.to ? 'Pay 1 worker' : 'Pay 1 silver', m]; }) };
  }
  return null;
}
function ask() {   /* after every drawing: a question that is a choice of words opens its card once the table has come to rest */
  clearTimeout(ask.t); if (!anyBox()) return; ask.t = setTimeout(function () {
    if (!myTurn() || UI.askOff === G.seq || G.over || !$('#start').hidden) return; var top = pend(); if (!top) return coachBox(); var p = G.P[VB.actor(G)], q = askList(top, p); if (!q || !q.opts.length) return;
    var skip = legalNow().some(function (m) { return m.k === 'skip'; });
    card(q.title, [h('h2', { text: q.title }), h('p', { text: q.text })], q.opts.map(function (o) { return { label: o[0], fn: function () { doMove(o[1]); } }; }).concat(skip ? [{ label: top.t === 'copy' ? 'Choose later' : 'Skip it', alt: 1, fn: function () { doMove({ k: 'skip' }); } }] : [], [{ label: 'See the table', alt: 1, fn: function () { UI.askOff = G.seq; render(); } }]), false);
    var B = document.querySelectorAll('#tv .acts .btn'); q.opts.forEach(function (o, i) { B[i].setAttribute('data-ask', JSON.stringify(o[1])); });
  }, still() ? 0 : 120);
}
/* a new thing is explained once, when it first matters */
var BTOLD = {}; try { BTOLD = JSON.parse(localStorage.getItem('vob_boxtold')) || {}; } catch (e) { }
function coachBox() {
  if (still() || UI.note || lesson()) return; var p = me(), M = legalNow(), k = null, T = { x8: function () { var n = VB.roadNext(p)[0]; return n && M.some(function (m) { return m.k === 'sell' && m.v === n.num; }) && 'Your road waits for a ' + n.num + ': sell ' + VB.GOODS[n.num] + ' for its reward.'; }, x11: function () { return M.some(function (m) { return m.k === 'crest' && !m.w; }) && 'Doubles! Touch a crest on stall ' + p.dice[0] + ' instead of using both dice.'; },
    x13: function () { return M.some(function (m) { return m.k === 'otake'; }) && 'Orchard: a die takes the pair of trees with its number.'; }, x6: function () { return p.silver >= 2 && !p.bought && G.way && 'The waystation in the back lane fits on any colour.'; }, x4: function () { return 'Three stones stand at your edge. Join them with built spaces.'; }, x10: function () { return G.goodsAt && 'Each round one tile leaves the stall of the white die.'; }, x14: function () { return 'The paper steward plays by its cards. Touch its name to look.'; },
    x9: function () { return 'Partners build one estate. Silver, workers and crates are shared.'; }, x5: function () { return Object.keys(G.depots).some(function (d) { return G.depots[d].some(function (t) { return t && t.k === 'pale'; }); }) && 'Pale Hall: build it for an action with the white die.'; },
    x2: function () { return Object.keys(G.depots).some(function (d) { return G.depots[d].some(function (t) { return t && /^(hoist|flock)$/.test(t.k); }); }) && 'An odd tile lies in the stalls: touch it to read it.'; } };
  for (var id in T) if (bx(id) && !BTOLD[id] && !k) { var t = T[id](); if (t) k = [id, t]; } if (!k) return; BTOLD[k[0]] = 1; try { localStorage.setItem('vob_boxtold', JSON.stringify(BTOLD)); } catch (e) { } UI.boxTip = [k[1], 'box-' + (/x[56]/.test(k[0]) ? 'x2' : k[0])]; lineSay(k[1]);
}
document.addEventListener('click', function (e) { if (UI.boxTip && e.target.closest && e.target.closest('#say') && $('#say').textContent === UI.boxTip[0]) GXR.open(UI.boxTip[1]); });   /* a tap on the line opens the page of the new thing */
function tapCrest(d, no) {
  var M = myTurn() ? legalNow().filter(function (m) { return m.k === 'crest' && m.id === no; }) : [], p = me(); if (!M.length) return crestCard(no, [], 'Doubles of ' + d + ' fetch it onto a keep. Workers may help.');
  var free = M.filter(function (m) { return !p.estate[m.cell].crest; }), w = M[0].w, cost = M[0].die === 'x' ? 'instead of the free action' : 'both dice' + (w ? ' and ' + pl(w, 'worker') : '');
  crestCard(no, free.length ? [{ label: 'Take it: ' + cost, fn: function () { doMove(free[0]); } }] : M.map(function (m) { return { label: 'Replace ' + VB.CRESTS[p.estate[m.cell].crest][1], fn: function () { doMove(m); } }; }));
  var b = document.querySelector('#tv .acts .btn'); if (b) b.setAttribute('data-ask', JSON.stringify(free[0] || M[0]));
}
/* what to touch next to make move m (the bulb and the touching player use it): a selector */
function touchFor(m) {
  if (m.k === 'copy' && !pend() && !tvOpen()) return '#copyB';
  if (/^(put|copy|tbonus|gain|use|kind|vp|pay|drop)$/.test(m.k) && !tvOpen()) return UI.askOff === G.seq ? '#askB' : null;
  var A = document.querySelectorAll('#tv:not([hidden]) [data-ask]'); for (var i = 0; i < A.length; i++) if (VB.same(JSON.parse(A[i].getAttribute('data-ask')), m)) return '#tv .acts .btn:nth-child(' + (i + 1) + ')'; if (tvOpen()) return null;
  var orch = function (sel) { return L.orchBeside || orchOpen() ? sel : '#orchB'; }, stall = function (v, sel) { return L.row && !document.querySelector('.stall[data-stall="' + v + '"].open') ? '.stall[data-stall="' + v + '"]' : sel; }, lane = function (sel) { return L.row && !$('#lane').classList.contains('open') ? '#lane' : sel; }, home = function (sel) { return $('#es').hidden ? '#orchB' : sel; };
  switch (m.k) {
    case 'otake': return orch('#or-' + m.slot); case 'oplace': return UI.sel !== m.s ? '#st-' + m.s : orch('#tc-' + VB.TERR[m.sp][1]); case 'crest': return stall(m.v, '#cr-' + m.id);
    case 'wk': return '#wkB'; case 'fetch': return '#fetchB'; case 'give': return '#gd-' + m.v; case 'swap': return lane('#bl-' + m.slot); case 'lane': return typeof m.slot === 'string' ? orch('#os-' + m.slot.slice(1)) : lane('#bl-' + m.slot);
    case 'lay': return UI.lay && UI.lay.v === m.v && UI.lay.slot === m.slot ? home('#ec-' + m.cell) : m.v ? stall(m.v, '#mt-' + m.v + '-' + m.slot) : lane('#bl-' + m.slot);
    case 'buy': return m.slot === 'w' ? lane('#bl-w') : typeof m.slot === 'string' ? orch('#os-' + m.slot.slice(1)) : null;
  }
  return null;
}
/* words for a rival's move, and for the new events of my own */
function boxDescribe(m, n, s) {
  var p = G.P[s];
  switch (m.k) {
    case 'stew': return n + ' plays'; case 'otake': return n + ' takes a pair of trees'; case 'oplace': return n + ' plants a pair of trees'; case 'gain': case 'use': return n + ' uses ' + (m.k === 'use' ? 'the ' + VB.BLD[m.b].name : 'the terrace'); case 'tbonus': return n + ' takes the ' + VB.FRUIT[m.id].toLowerCase() + ' bonus';
    case 'put': return n + ' puts it in the ' + (m.to ? 'shared' : 'own') + ' storage'; case 'wk': return n + ' hires 2 workers for 1 silver'; case 'crest': return n + ' takes the crest ' + VB.CRESTS[m.id][1]; case 'copy': return n + ' borrows the lore of ' + G.seats[m.p].name; case 'pay': return n + ' keeps ' + VB.CRESTS[m.id][1] + ' for 1 ' + (m.to ? 'worker' : 'silver'); case 'drop': return n + ' gives away ' + VB.CRESTS[m.id][1];
    case 'lay': return n + ' builds ' + aName(m.v ? G.depots[m.v][m.slot] : G.black[m.slot]) + ' at once'; case 'fetch': return n + ' fetches a keep for 5 points'; case 'kind': return n + ' takes all ' + VB.GOODS[m.v] + ' from the stalls'; case 'lane': return n + ' takes ' + aName(VB.buyTile(G, m)) + ' for free'; case 'swap': return n + ' trades 5 crates for a tile'; case 'give': return n + ' pays 1 ' + VB.GOODS[m.v]; case 'vp': return n + ' buys ' + pl(m.id, 'point');
  }
  return null;
}
function boxEvent(ev, riv) {   /* the picture of a new event; a promise */
  var nm = G.seats[ev.p] ? G.seats[ev.p].name : '', say = function (t, ms) { setCap(t); return hold(ms || (riv ? 900 : 700)); }, at = function (id) { var e = document.getElementById(id); return e && e.getBoundingClientRect(); };
  switch (ev.e) {
    case 'road': var to = at(pid(ev.p, 'rd-' + ev.i)); return flyEl(crateEl(ev.g), scoreEl(ev.p) && at('gd-' + ev.g) || rectOf('goods'), to, 380).then(function () { if (!ev.hit) return; sfx('chain'); buzz(14); var e = document.getElementById(pid(ev.p, 'rd-' + ev.i)); if (e) e.classList.add('hop'); return say((riv ? nm + ': ' : 'Road: ') + VB.GAIN[ev.hit].toLowerCase() + '.', 800); });
    case 'crest': sfx('fire'); return say((riv ? nm + ' takes ' : 'Yours: ') + VB.CRESTS[ev.id][1] + '.', 900);
    case 'crestoff': return say((riv ? nm + ' gives away ' : 'Gone: ') + VB.CRESTS[ev.id][1] + '.'); case 'plant': sfx('place'); return hold(260); case 'layer': sfx('big'); return say((riv ? nm + ' fills' : 'You fill') + ' a whole layer of the orchard.', 900); case 'lap': sfx('big'); return say('Target reached. The next one is ' + ev.target + '. A free action!', 1200);
    case 'stewdie': return say(nm + ' rolls a ' + ev.v + '.', 600); case 'stewput': return say('It puts ' + (ev.tile.t === 'wild' ? 'a turned tile' : aName(ev.tile)) + ' on its card.'); case 'stewres': return say('It lays ' + (ev.tile.t === 'wild' ? 'a turned tile' : aName(ev.tile)) + ' in reserve.'); case 'stewcard': sfx('score'); return say('Its card is full.'); case 'stewtree': return say('It takes a pair of trees.'); case 'fetch': return hold(200);
  }
  return null;
}
