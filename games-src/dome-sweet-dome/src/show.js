// show.js: what is on the table (DSDShow). `shown` follows the events one by one, never the engine's final state. All calls to the 3D table are here.
window.DSDShow = (function () { 'use strict';
var E = DSDEngine, K = E.K, W = DSDWords, $ = function (s) { return document.querySelector(s); }, S = null, shown = null, L = null, fast = false, hurry = false, wake = [], mine = {}, born = 0, tags = [], busy = false;
var three = function () { return window.DSDStage && DSDStage.on ? DSDStage : null; };
function wait(ms) { if (fast || hurry) return Promise.resolve(); return new Promise(function (ok) { var t = setTimeout(end, ms * (S.first && S.first.stage < 4 ? 1.5 : 1) / S.speed); function end() { clearTimeout(t); wake.splice(wake.indexOf(end), 1); ok(); } wake.push(end); }); }
function rush() { if (!busy || performance.now() - born < 120) return; // the tap that gave the answer is not a tap to hurry
  hurry = true; wake.slice().forEach(function (f) { f(); }); }
function seen(p) { return p && !fast ? Promise.race([p, new Promise(function (ok) { wake.push(ok); setTimeout(ok, 2600); })]) : Promise.resolve(); } // a 3D move never holds the game up
var art = window.DSD_TOYS || null;
function pic(id, cls) { var c = art && art[id]; return c ? '<span class="pic ' + (cls || '') + '" style="background-position:' + (c[0] * 100 / 9) + '% ' + (c[1] * 100 / (art._rows - 1)) + '%"></span>' : '<span class="pic none ' + (cls || '') + '"></span>'; }
var ICON = { coins: 'coin', meals: 'meal', people: 'person', crates: 'crate', plans: 'plan' };
function icon(w) { return w === 'people' ? '<span class="pic ic who"></span>' : pic(ICON[w] || w, 'ic'); }   // people as the white sign's little man: a figure in the snow can stand for several
// the small second sign: what this card is about
var SIGN = { doorbot: 'panicroom', valet: 'crate', tidybot: 'cratehall', buddy: 'favour', foreman: 'plan', postie: 'postoffice', borer: 'deepshaft', auditor: 'coin', beaver: 'plan', blender: 'meal', sergeant: 'banner', pickaxe: 'tinquarry', handyman: 'spareparts', librarian: 'drawer', nurse: 'flasks', snatcher: 'soup', bouncer: 'towerblock', thinker: 'idea', piler: 'crate', forklift: 'dock',
  monday: 'crate', volunteers: 'person', buried: 'compost', mince: 'meal', rent: 'huts', library: 'drawer', filing: 'plan', mugs: 'coin', plansale: 'plan', flatpack: 'crate', taxman: 'coin', bitofall: 'swapshop', whipround: 'coin', takeapart: 'shredder', friends: 'favour', present: 'favour', again: 'echo', thinkbig: 'towerblock', fertiliser: 'cabbages', interest: 'coin', quiet: 'windowbox', digsnacks: 'sandpit', promises: 'plan', lateshift: 'sparkwheel', showoff: 'banner',
  belts: 'coin', salad: 'cabbages', eureka: 'plan', crateorder: 'crate', testdrive: 'drawer', glow: 'gaswell', screws: 'crate', sightseers: 'viewinn', barter: 'swapshop', snacks: 'soup', hiss1: 'seconddome', hiss2: 'seconddome', queue: 'soup', oops1: 'spareparts', oops2: 'spareparts', oops3: 'spareparts', button: 'robot-mad', wobble: 'hamsters', lightsout: 'batteries', newhelper: 'agenda' };
// what a card looks like when it is not a building: the things it gives and takes
function face(k) {
  if (k.kind === 'building') return pic(k.id); return big1(k) + (SIGN[k.id] ? pic(SIGN[k.id], 'sign') : '');
}
function big1(k) {
  if (k.kind === 'helper') return pic('robot-mad') + (k.lose ? '<b class="less">-' + k.lose + '</b>' : ''); if (k.kind === 'favour') return pic({ 'f-meals': 'meal', 'f-crate': 'crate', 'f-plan': 'plan', 'f-coins': 'coin', 'f-people': 'person' }[k.id]) + pic('favour', 'mini');
  if (k.kind === 'mishap') { var d = k.do[0], n = d[0] === 'lose' || d[0] === 'oops' ? d[1] : 0; return pic({ dinner: 'meal', forms: 'plan', newhelper: 'robot', readme: 'agenda' }[k.id] || 'leave') + (n ? '<b class="less">-' + n + '</b>' : ''); }
  if (k.id === 'shift') return ['coin', 'meal', 'crate', 'plan'].map(function (i) { return pic(i, 'four'); }).join(''); if (k.id === 'uhoh') return pic('leave'); return pic(k.kind === 'rule' ? 'rule' : k.kind === 'idea' ? 'idea' : 'agenda');
}
function total(p) { return p.out ? 0 : p.people + p.b.reduce(function (n, b) { return n + K[S.G.k[b.c]].people; }, 0); }
function crates(p) { return p.b.reduce(function (n, b) { return n + b.cr; }, 0); }
function fresh() { var G = S.G; shown = { p: G.p.map(function (p) { return { people: p.people, coins: p.coins, meals: p.meals, out: p.out, hand: p.hand.concat(p.first), n: p.hand.length + p.first.length, b: p.b.map(function (b) { return { c: b.c, cr: b.cr }; }) }; }), card: G.card === null ? null : G.k[G.card], deck: G.deck.length }; }
function start(s, keep) { S = s; mine = {}; since = []; tags = []; if (keep) fresh(); else { var c = E.CD.setup; shown = { p: S.G.p.map(function () { return { people: c.people, coins: c.coins, meals: c.meals, out: false, hand: [], n: c.plans, b: [] }; }), card: null, deck: S.G.seats === 1 ? 9 : 8 }; } }
function state() { return { people: shown.p[0].people, total: total(shown.p[0]), b: shown.p[0].b.map(function (b) { return { c: b.c, id: S.G.k[b.c], cr: b.cr }; }), rivals: shown.p.slice(1).map(function (p) { return { total: total(p), b: p.b.map(function (b) { return S.G.k[b.c]; }) }; }) }; }
function same() { return shown.p.every(function (p, s) { var q = S.G.p[s]; return total(p) === E.total(S.G, s) && (p.out || p.people === q.people) && p.coins === q.coins && p.meals === q.meals && p.b.length === q.b.length && p.b.every(function (b) { var o = q.b.find(function (x) { return x.c === b.c; }); return o && o.cr === b.cr; }); }); }

function apply(e) { // one event on the shown state
  var p = e.s === null || e.s === undefined ? null : shown.p[e.s], at = function (c) { return p.b.find(function (b) { return b.c === c; }); };
  switch (e.e) {
    case 'flip': shown.card = e.id; shown.deck = Math.max(0, shown.deck - 1); break; case 'shuffle': shown.deck = e.n; break; case 'add': shown.deck++; break;
    case 'gain': p[e.what] += e.n; break; case 'drop': p[e.what] -= e.n; break; case 'short': p.people = 0; break; case 'out': p.out = true; break;
    case 'draw': p.n += e.n; if (e.s === 0) S.G.p[0].hand.filter(function (c) { return p.hand.indexOf(c) < 0; }).slice(0, e.n).forEach(function (c) { p.hand.push(c); }); break;
    case 'discard': p.n--; p.hand = p.hand.filter(function (c) { return c !== e.c; }); break; case 'build': p.b.push({ c: e.c, cr: 0 }); p.n--; p.hand = p.hand.filter(function (c) { return c !== e.c; }); break;
    case 'raze': p.b.splice(p.b.indexOf(at(e.c)), 1); p.people += e.n; if (e.home) p.n++; break; case 'crate': at(e.c).cr += e.n; break; case 'spend': at(e.c).cr--; break; case 'move': at(e.c).cr--; at(e.to).cr++; break;
  }
}
function count(e) { // what a card did to me and to my dome, for the sentence after it and for the result
  if (e.s !== 0) return; var T = S.tale, add = function (k, n) { mine[k] = (mine[k] || 0) + n; };
  if (e.e === 'gain' || e.e === 'drop') { var n = e.e === 'gain' ? e.n : -e.n; add(e.what, n); if (e.what === 'people') { var o = n < 0 ? T.lost : T.got; o[e.w] = (o[e.w] || 0) + e.n; since1(e.w, n); } }
  if (e.e === 'draw') add('plans', e.n); if (e.e === 'discard') add('plans', -1); if (e.e === 'crate') add('crates', e.n); if (e.e === 'spend') add('crates', -1);
  if (e.e === 'build') { mine.built = K[e.id].name; mine.moved = e.n; T.got[e.id] = (T.got[e.id] || 0) + e.n; T.built = (T.built || 0) + 1; } if (e.e === 'raze') { mine.lost = K[e.id].name; since.push({ t: K[e.id].name + ' closed', n: 0, turn: S.turn }); T.closed = (T.closed || 0) + 1; } if (e.e === 'short') T.lost[e.w] = T.lost[e.w] || 0;
}

/* ---- drawing the parts around the globe ---- */
function box(el, r) { el.style.left = r.x + 'px'; el.style.top = r.y + 'px'; el.style.width = r.w + 'px'; el.style.height = r.h + 'px'; }
function layout() {
  L = DSDLayout(innerWidth, innerHeight, S ? S.G.seats - 1 : 3); document.documentElement.style.fontSize = 16 * (L.tall || innerWidth >= 1024 ? L.U : Math.max(L.U, .9)) + 'px';   /* a phone on its side keeps readable words */ document.body.classList.toggle('tall', L.tall);
  box($('#goods'), L.goods); box($('#line'), L.line); box($('#panel'), L.panel); box($('#menu'), L.menu); var g = L.globe, r = 3 * g.px; box($('#flat'), { x: g.cx - r, y: g.cy - r, w: 2 * r, h: 2 * r }); cardAt(); if (S) { rivals(); goods(); flat(); } return L;
}
function rivals() {
  $('#rivals').innerHTML = shown.p.slice(1).map(function (p, i) { var r = L.rivals[i], gap = L.rivals[1] ? L.rivals[1].x - L.rivals[0].x : 999, w = Math.min(gap - 6, r.hi * (three() ? 1.1 : .86)); return '<button type="button" class="riv' + (p.out ? ' out' : '') + '" data-riv="' + (i + 1) + '" style="left:' + (r.x - w / 2) + 'px;top:' + (r.foot - r.hi) + 'px;width:' + w + 'px;height:' + r.hi + 'px" aria-label="' + S.names[i + 1] + ', ' + total(p) + ' people"><b class="num">' + total(p) + '</b><i>' + S.names[i + 1] + '</i></button><p class="tag" style="left:' + r.x + 'px;top:' + (r.foot + 3) + 'px;max-width:' + (L.tall ? innerWidth * .28 : r.hi * 1.2) + 'px">' + (p.out ? 'gone' : tags[i + 1] || '') + '</p>'; }).join('');
}
function goods(hot) {
  var p = shown.p[0], v = { coins: p.coins, meals: p.meals, plans: p.n, crates: crates(p), people: p.people };
  var s = window.DSDHand && DSDHand.spec, q = s && s.q.k, few = s && s.B.length < 3, now = s && q !== 'work' && q !== 'raze' && shown.card && shown.card !== 'shift' && s.B.length < 5 && !(q === 'place' && !v.crates), drawer = s ? DSDHand.drawer() : '', t = q === 'work' && s.page === 'top' && aim(); // only what this moment needs; everything else is one touch on my dome away
  var chips = !s ? ['coins', 'meals'] : q === 'work' ? { top: ['coins', 'meals'], plans: ['coins'], jobs: ['coins', 'meals'] }[s.page] || [] : q === 'raze' ? ['coins', 'meals'] : s.P.length || W.gain(s.q) || !few && q !== 'mix' && q !== 'mince' ? [] : ['coins', 'meals'];
  $('#goods').innerHTML = (now ? '<button type="button" id="now" data-now="1" class="k-' + K[shown.card].kind + '">' + K[shown.card].name.replace('Favour: ', 'Favour, ') + '</button>' : '') + (s && W.gain(s.q, p, v.crates, K[shown.card]) ? '<p class="gain">' + W.gain(s.q, p, v.crates, K[shown.card]) + '</p>' : '') + '<div class="tray">' + chips.map(function (k) { return '<button type="button" class="chip' + (hot === k ? ' hot' : '') + '" data-g="' + k + '" >' + icon(k) + '<b>' + v[k] + '</b>' + '<small>' + (k === 'people' ? 'no house' : v[k] === 1 ? k.slice(0, -1) : k) + '</small></button>'; }).join('') + (drawer || (q === 'raze' || q === 'work' && s.page !== 'top' && !t ? soon(1) : t ? '<p id="aim">' + t + '</p>' : hot === 'pile' ? '<button type="button" id="pile" class="' + (hot || '') + '" aria-label="Look at the cards to come"><b>' + shown.deck + '</b><span>' + (shown.deck === 1 ? 'card this round' : 'cards this round') + '</span></button>' : '')) + '</div>';
  $('#flat .num').textContent = total(p);
}
// what this round still brings for certain: the cards not turned over yet, and the next mishaps the Uh-Ohs among them will add
function threat() { var G = S.G, v = E.view(G, 0), L = v.left.concat(v.add), ids = L.map(function (x) { return x.id; }), m = G.mishap, me = G.p[0], glass = me.b.some(function (b) { return G.k[b.c] === 'glassgardens'; }), o = { cards: L.length, lose: 0, helpers: 0, end: false, meals: 0, dinner: false, have: me.meals, by: [] };
  ids.slice().forEach(function (id) { if (id === 'uhoh' && E.MISHAPS[m]) ids.push(E.MISHAPS[m++]); }); ids.forEach(function (id) { var k = K[id]; if (id === '?helper' || id === 'newhelper') o.helpers++; if (!k || k.kind !== 'mishap' && k.kind !== 'helper') return; var was = o.lose; o.lose += k.lose || 0; k.do.forEach(function (d) { if (d[0] === 'lose' || d[0] === 'oops') o.lose += d[1]; if (d[0] === 'dinner') o.dinner = true; if (d[0] === 'end') o.end = true; }); if (o.lose > was) o.by.push([id, o.lose - was]); });
  var known = {}; L.concat(v.disc).forEach(function (x) { known[x.id] = 1; }); if (G.card !== null) known[G.k[G.card]] = 1; o.most = o.helpers * Math.max.apply(null, [0].concat(E.CD.cards.filter(function (c) { return c.kind === 'helper' && !known[c.id]; }).map(worst)));   // secret helpers: the hardest of those nobody has seen
  o.meals = me.b.filter(function (b) { return G.k[b.c] !== 'banner' && !(glass && b.cr); }).length; return o; }
function worst(k) { var n = k.lose || 0; k.do.forEach(function (d) { n += d[0] === 'piler' ? d[1] : d[0] === 'razeor' ? d[1] : d[0] === 'fewmeals' ? d[2] : d[0] === 'bouncer' ? Math.max.apply(null, S.G.p.map(function (p) { return p.b.length; })) : 0; }); return n; }   // the most one helper can take
function soon(small) { var o = threat(), L = [], few = o.dinner && o.meals > o.have, all = o.helpers ? (o.lose || 1) + ' to ' + (o.lose + o.most) : o.lose;
  if (small) return !o.dinner && !o.lose && !o.helpers ? '' : '<button type="button" id="pile" class="brief" aria-label="What this round still brings">' + (o.dinner ? '<i class="' + (few ? 'bad' : '') + '">' + (o.meals ? 'Dinner eats ' + W.n(o.meals, 'meals') : 'Dinner is free') + '</i>' : '') + (o.lose || o.helpers ? '<i class="bad">' + 'All lose ' + (o.helpers ? all + ' people' : W.n(all, 'people')) + '</i>' : '') + '</button>';   // beside coins and meals while I choose
  if (o.dinner) L.push('<span class="' + (few ? 'bad' : '') + '">' + icon('meals') + '<i>' + (!o.meals ? 'Dinner is free,<br>no house to feed' : 'Dinner eats ' + W.n(o.meals, 'meals') + ',<br>' + (few ? 'or ' + W.n(o.meals - o.have, 'people') + ' leave' : 'each missing: -1 person')) + '</i></span>'); if (o.lose || o.helpers) L.push('<span class="bad">' + pic('leave', 'ic') + '<i>' + 'All lose ' + all + ',<br>people outside first' + '</i></span>'); if (o.end) L.push('<span><i>The game<br>can end</i></span>');
  return '<button type="button" id="pile" class="soon" aria-label="Look at the cards to come"><b>' + (o.cards ? 'In the ' + (o.cards === 1 ? 'last card' : o.cards + ' cards') + ' left this round:' : 'This round is over') + '</b>' + (L.length ? L.join('') : '<span><i>Nothing bad</i></span>') + '</button>'; }
var since = []; // what the cards did to my people since my last answer; stands in my dome's window until I answer
function since1(w, n) { var l = since[since.length - 1], t = K[w] ? K[w].name.replace('Favour: ', 'A favour, ') : W.ACT[w] || 'You'; if (l && l.t === t && l.turn === S.turn) l.n += n; else since.push({ t: t, n: n, turn: S.turn }); }
function aim() { return S.first && window.DSDGuide && DSDGuide.aim(S); }
function place() { var me = total(shown.p[0]), n = S.G.seats, r = 1 + shown.p.filter(function (p) { return total(p) > me; }).length; return n === 1 ? 'Mishap ' + (S.G.mishap || 0) + ' of 13' : r === 1 ? (shown.p.some(function (p, i) { return i && total(p) === me; }) ? 'You share the lead' : 'You lead') : 'You are ' + ['', '', '2nd', '3rd', '4th', '5th'][r] + ' of ' + n; }
function have(w) { var p = shown.p[0]; return w === 'plans' ? p.n : w === 'crates' ? crates(p) : p[w]; }
function flat() { $('#flat .town').innerHTML = shown.p[0].b.map(function (b) { return '<span>' + pic(S.G.k[b.c]) + (b.cr ? '<b>' + b.cr + '</b>' : '') + '</span>'; }).join(''); }
function table() { document.body.classList.toggle('three', !!three()); if (three()) DSDStage.show(state()); }
function all() { rivals(); goods(); flat(); card(shown.card); table(); }

var big = false, KINDS = { mishap: 'A mishap hits everybody. It comes again every round.', helper: 'A helper costs everybody people. It comes again every round.', rule: 'A house rule is for everybody, once every round.', idea: 'An idea is for everybody, once every round.', favour: 'Only for you, once every round.' };
function cardAt() { var c = $('#card'), g = L.globe, r = L.card, room = L.tall ? Math.max(6 * g.px, Math.min(306, L.goods.y - 4 - g.cy + 3.15 * g.px)) : 999, w = Math.min(innerWidth * .74, 330 * L.U, Math.max(255, room / 1.36)), h = Math.min(room, w * 1.36); box(c, big ? { x: g.cx - w / 2 - (L.tall ? Math.max(0, g.cx + w / 2 - innerWidth + 8) : 0), y: L.tall ? Math.min(g.cy - 3.15 * g.px, L.goods.y - h - 4) : Math.max(8, g.cy - h * .5), w: w, h: h } : r); c.classList.toggle('big', big); box($('#dome'), { x: g.cx - 2 * g.px, y: g.cy + 1.75 * g.px, w: 4 * g.px, h: 4 }); }
function card(id, how) { var c = $('#card'), k = id && K[id]; var was = big && !c.hidden; big = how === 'big'; if (was && !big) return away(c); c.hidden = !k || !big; if (k) { c.className = 'k-' + k.kind; c.innerHTML = '<em>' + (k.id === 'shift' ? 'Your turn' : k.kind === 'start' ? 'Everybody' : k.kind === 'favour' ? 'Only you' : W.KIND[k.kind]) + '</em><span class="art">' + face(k) + '</span><b>' + k.name + '</b><p>' + k.text + '</p>' + (KINDS[k.kind] ? '<small>' + KINDS[k.kind] + '</small>' : ''); } cardAt(); }
function away(c) { if (fast || hurry || !c.animate) { c.hidden = true; return; } var g = L.goods, r = c.getBoundingClientRect(); c.animate([{ transform: 'none', opacity: 1 }, { transform: 'translate(' + (g.x + g.w / 2 - r.left - r.width / 2) + 'px,' + (g.y - r.top - r.height / 2) + 'px) scale(.12)', opacity: .5 }], { duration: 260 / S.speed, easing: 'cubic-bezier(.5,0,.8,.5)' }).finished.then(function () { if (!big) c.hidden = true; }); } // the card goes back to the pile
function say(t, now) { var el = $('#say'); if (el.textContent !== t) el.textContent = t; var ln = $('#line'); ln.classList.toggle('now', !!now); if (now && ln.animate) ln.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.1)' }, { transform: 'scale(1)' }], 260); document.body.classList.toggle('two', !!now && el.offsetHeight > 2.6 * parseFloat(getComputedStyle(el).fontSize)); }
function pop(text, x, y, bad) { if (fast || hurry) return; var e = document.createElement('b'); e.className = 'pop' + (bad ? ' bad' : ''); e.innerHTML = text; e.style.left = x + 'px'; e.style.top = y + 'px'; document.body.appendChild(e); setTimeout(function () { e.remove(); }, 1300 / S.speed); }
function fly(what, n, from) { // a number goes from its cause to its place
  if (fast || hurry) return; var t = (what === 'plans' ? $('#panel') : $('#goods [data-g="' + what + '"]') || $('#goods')).getBoundingClientRect(), a = from || { x: L.card.x + L.card.w / 2, y: L.card.y + L.card.h / 2 }, to = what === 'people' ? { x: L.globe.cx, y: L.globe.cy + 2.4 * L.globe.px } : { x: t.x + t.width / 2, y: t.y + t.height / 2 }; if (n < 0) { var q = a; a = to; to = q; }
  var e = document.createElement('b'); e.className = 'fly' + (n < 0 ? ' bad' : ''); e.innerHTML = (n > 0 ? '+' : '') + n + icon(what); e.style.left = a.x + 'px'; e.style.top = a.y + 'px'; document.body.appendChild(e); var dx = to.x - a.x, dy = to.y - a.y; if (e.animate) e.animate([{ transform: 'translate(-50%,-50%) scale(.5)' }, { transform: 'translate(-50%,-90%) scale(1.25)', offset: .3 }, { transform: 'translate(-50%,-90%) scale(1.25)', offset: .5 }, { transform: 'translate(calc(-50% + ' + dx + 'px),calc(-50% + ' + dy + 'px)) scale(.8)' }], { duration: 640 / S.speed, easing: 'cubic-bezier(.4,0,.4,1)' }); setTimeout(function () { e.remove(); }, 620 / S.speed);
}
function origin(w) { var t = three(), b = shown.p[0].b.find(function (b) { return S.G.k[b.c] === w; }); return b ? t ? t.at(b.c) : { x: L.globe.cx, y: L.globe.cy } : null; }
function spot(c) { var t = three(), q = t && t.at(c); return q || { x: L.globe.cx, y: L.globe.cy }; }

/* ---- playing a list of events ---- */
var rank = []; function note(s, t, r) { if (r >= (rank[s] || 0)) { rank[s] = r; tags[s] = t; } } // one tag a rival: the largest thing done on this card
function folk(s, n) { sums[s] = (sums[s] || 0) + n; note(s, (sums[s] > 0 ? '+' : '') + sums[s] + ' people', 2); } var sums = [];
function rivalNote(e) { clear(); var s = e.s, k = e.id && K[e.id]; if (e.e === 'act' && e.act !== 'build') note(s, W.ACT[e.act], 1); else if (e.e === 'build') note(s, '+ ' + k.name, 4); else if (e.e === 'raze') note(s, '- ' + k.name, 5); else if (e.e === 'out') tags[s] = 'gone'; else if ((e.e === 'gain' || e.e === 'drop') && e.what === 'people') folk(s, e.e === 'gain' ? e.n : -e.n); }
var GAIN = { Dig: 'coin', Grow: 'meal', Study: 'plan' }; GAIN['Stock up'] = 'crate'; var DOES = { Dig: ' digs for coins', Grow: ' grows meals', Study: ' draws plans' }; DOES['Stock up'] = ' stocks crates';
function into(i, html) { if (fast || hurry) return; var r = L.rivals[i], e = document.createElement('i'); e.className = 'drop'; e.innerHTML = html; e.style.left = r.x + 'px'; e.style.top = r.foot - r.hi * .62 + 'px'; document.body.appendChild(e); setTimeout(function () { e.remove(); }, 640 / S.speed); } // what a rival takes falls into its dome
// a Shift: the rivals move one after the other, each move is seen; a card for everybody: all numbers roll at once
async function rivalsMove() { var t = three(), T = tags, turn = shown.card === 'shift' && !hurry && !fast, roll = function (p, i) { if (t && !hurry && !fast) t.play({ k: 'rival', i: i, total: total(p), b: p.b.map(function (b) { return S.G.k[b.c]; }) }); };
  if (!turn) { tags = T.map(function (x, s) { return x === 'gone' ? x : sums[s] ? (sums[s] > 0 ? '+' : '') + sums[s] : ''; }); rivals(); shown.p.slice(1).forEach(roll); await wait(420); return; } goods(); say('Watch the rivals.');
  for (var i = 1; i < shown.p.length; i++) { if (!T[i]) { roll(shown.p[i], i - 1); continue; } tags = []; rivals(); var name = T[i].slice(2), id = T[i][0] === '+' && Object.keys(K).find(function (k) { return K[k].kind === 'building' && K[k].name === name; }), g = id || GAIN[T[i]]; say(S.names[i] + (id ? ' builds ' + name : DOES[T[i]] || (T[i][0] === '-' ? ' loses ' + name : ' does a job')) + '.'); if (g) { into(i - 1, pic(g)); await wait(420); } roll(shown.p[i], i - 1); await wait(400); }
  tags = []; rivals(); }
var MOOD = { wobble: 'shake', lightsout: 'dark', dinner: 'dinner', button: 'mad', readme: 'wave' };
async function me(e, sum) {
  var t = three(), k = e.id && K[e.id], a;
  if (e.e === 'build') { goods(); flat(); if (window.DSDHand) DSDHand.rest(); say('Open: ' + k.name + '.'); setTimeout(function () { DSDSound.play('build'); }, t && !hurry ? 1620 / S.speed : 0); if (t && !hurry && !fast) { await seen(t.play({ k: 'build', c: e.c, id: e.id })); t.play({ k: 'total', n: total(shown.p[0]) }); } else await wait(300); say(W.after('', { built: k.name, moved: k.people }, S.G.turn)); a = spot(e.c); if (k.people) pop('+' + k.people + icon('people'), Math.min(a.x, innerWidth - 60), a.y); await wait(480); return; }
  if (e.e === 'raze') { DSDSound.play('raze'); say(k.name + ' is closed.'); goods(); flat(); if (t && !hurry && !fast) await seen(t.play({ k: 'raze', c: e.c })); await wait(350); return; }
  if (e.e === 'crate' || e.e === 'spend' || e.e === 'move') { DSDSound.play('crates'); goods('crates'); flat(); a = spot(e.c); var d = e.e === 'crate' ? e.n : -1; pop((d > 0 ? '+' : '') + d + icon('crates'), a.x, a.y, d < 0); if (t && !hurry && !fast) { t.play({ k: 'crate', c: e.c, n: d }); if (e.to !== undefined) t.play({ k: 'crate', c: e.to, n: 1 }); } await wait(260); return; }
  if (e.e === 'gain' || e.e === 'drop') { var n = e.e === 'gain' ? sum : -sum;
    if (e.what === 'people') { DSDSound.play(n < 0 ? 'leave' : 'arrive'); say((K[e.w] ? K[e.w].name.replace('Favour: ', '') : 'Your job') + (n < 0 ? ' takes ' : ' brings ') + W.n(Math.abs(n), 'people') + '.'); fly('people', n, origin(e.w)); if (t && !hurry && !fast) { t.play({ k: 'total', n: total(shown.p[0]) }); await Promise.race([seen(t.play({ k: n < 0 ? 'leave' : 'arrive', n: Math.abs(n) })), wait(n < 0 ? 850 : 520)]); } else await wait(500); goods(); return; }
    if (e.w === 'dinner' && e.e === 'drop') { say('Dinner: one meal for every building.'); shown.p[0].b.slice(0, e.n).forEach(function (b, i) { var q = spot(b.c); setTimeout(function () { pop('-1' + icon('meals'), q.x, q.y, 1); }, i * 130 / S.speed); }); await wait(300 + e.n * 110); }
    DSDSound.play(e.what); if (t && !hurry && !fast && (e.w === 'dig' || e.w === 'grow')) t.play({ k: 'job' }); fly(e.what, n, origin(e.w) || (n < 0 && e.w !== 'dinner' ? { x: L.globe.cx, y: L.globe.cy } : null)); // paid into the dome
    await wait(380); goods(e.what); return; }
  if (e.e === 'draw') { DSDSound.play('plans'); fly('plans', e.n, origin(e.w)); await wait(320); goods('plans'); if (window.DSDHand) DSDHand.rest(); return; }
  if (e.e === 'discard') { DSDSound.play('plans'); goods('plans'); if (window.DSDHand) DSDHand.rest(); await wait(260); return; }
  if (e.e === 'saved') { say(K[e.by].name + ' saves the day.'); await wait(900); return; } if (e.e === 'passed') { say(S.names[e.from] + ' passes you a plan.'); await wait(700); return; } if (e.e === 'out') { say('Your dome is empty.'); DSDSound.play('bad'); await wait(1400); }
}
var stale = false; function clear() { if (stale) { tags = []; rank = []; sums = []; stale = false; } } // the tags of the last card stay until somebody does something new
async function flip(e) {
  var k = K[e.id], own = e.s, mineToo = own === null || own === undefined || own === 0; stale = true; mine = {}; S.turn = e.turn; rivals(); goods();
  if (!mineToo) { clear(); tags[own] = k.name.replace('Favour: ', '+ '); rivals(); card(e.id); say(S.names[own] + ' gets a favour.'); await wait(300); return; }
  DSDSound.play('card'); var known = S.met[e.id]; card(e.id, e.id === 'shift' && known ? '' : 'big'); goods(); $('#card').classList.remove('turn'); void $('#card').offsetWidth; $('#card').classList.add('turn'); say(k.kind === 'start' && e.id === 'shift' ? 'A Shift. Everybody does one thing.' : k.kind === 'favour' ? 'Only for you. Tap to go on.' : 'Read, or tap to go on.');
  await wait(k.id === 'shift' ? (known ? 260 : 900) : known ? 760 : 1900); S.met[e.id] = 1; if (big) { card(e.id); await wait(known ? 140 : 240); } var t = three(), m = k.kind === 'helper' ? 'mad' : MOOD[e.id]; if (m === 'mad') DSDSound.play('bad'); if (t && m && !hurry && !fast) { var q = t.play({ k: 'mood', m: m }); if (!known) await seen(q); }
}
async function play(list, hook) {
  if (!list.length) return; busy = true; born = performance.now(); hurry = false; var open = false, game = S;   // another game may start while this one is still being shown: then nothing more of this one may touch the table
  for (var i = 0; i < list.length; i++) { if (S !== game) return; var e = list[i];
    if (e.e === 'flip' || e.e === 'end') { if (open) { open = false; await rivalsMove(); } if (e.e === 'flip' && S.turn && !hurry && !fast && mine.people && !mine.built) { say(W.after(shown.card, mine, S.turn)); await wait(520); } if (hook) { if (hurry) { rivals(); goods(); table(); } hurry = hurry && !(hook.stops && hook.stops(e)); await hook(e, i); if (S !== game) return; } }
    if (e.e === 'flip') { apply(e); await flip(e); continue; }
    if (e.e === 'shuffle') { apply(e); goods(); goods('pile'); say('Round over. ' + place() + '.'); await wait(1300); continue; }
    if (e.e === 'add') { apply(e); goods('pile'); var k = K[e.id]; if (e.secret) say(k.kind === 'helper' ? 'A secret helper joins the pile.' : 'A secret rule joins the pile.'); else say((e.s ? S.names[e.s] + ' adds ' : e.s === 0 ? 'You add ' : 'New card: ') + k.name.replace('Favour: ', 'a favour, ') + '.'); if (!e.s) await wait(e.s === 0 ? 420 : 620); continue; }
    if (e.s === 0) { var sum = e.n; if (e.e === 'gain' || e.e === 'drop') while (list[i + 1] && list[i + 1].e === e.e && list[i + 1].s === 0 && list[i + 1].what === e.what && list[i + 1].w === e.w) { apply(e); count(e); e = list[++i]; sum += e.n; } apply(e); count(e); if (hook && hook.mine) hook.mine(e); await me(e, sum); continue; }
    if (e.s > 0) { apply(e); rivalNote(e); open = true; }
  }
  if (S !== game) return; if (open) { await rivalsMove(); if (S !== game) return; } var p = shown.p[0], q = S.G.p[0]; p.hand = q.hand.concat(q.first); shown.p.forEach(function (x, s) { x.n = S.G.p[s].hand.length + S.G.p[s].first.length; }); shown.deck = S.G.deck.length + S.G.add.length; S.G.p.forEach(function (x, s) { if (s && !x.out && x.ask && x.ask.k === 'raze') tags[s] = 'must close one'; }); if (hurry || fast) all(); else { rivals(); goods(); flat(); } busy = false; hurry = false;
}
return { threat: threat, soon: soon, place: place, have: have, start: start, play: play, layout: layout, all: all, same: same, aim: function () { goods(); }, answered: function () { since = []; }, rush: rush, say: say, card: card, goods: goods, face: face, pic: pic, icon: icon, total: total, spot: spot, three: three, pop: pop, state: state, wait: wait, get L() { return L; }, get since() { return since; }, get shown() { return shown; }, get busy() { return busy; }, get big() { return big; }, fast: function (v) { fast = v; }, get isFast() { return fast; } };
})();
