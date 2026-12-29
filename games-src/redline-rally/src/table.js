/* The table: cards, my cockpit, the rivals at the edge, the camera over the land. Drawing only; the order of play is in play.js.
   The land is painted in world.js, cars and everything that moves in live.js, card pictures, faces and dials in art.js.
   UI.vis[i] = what the table SHOWS for car i. The engine resolves a whole turn at once, the table catches up one step at a time. */
var $ = function (s) { return document.querySelector(s); };
function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
function lsGet(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
function lsSet(k, v) { try { localStorage.setItem(k, v); } catch (e) { } }
function ord(n) { return n + (n % 10 === 1 && n !== 11 ? 'st' : n % 10 === 2 && n !== 12 ? 'nd' : n % 10 === 3 && n !== 13 ? 'rd' : 'th'); }
function plural(n, w) { return n + ' ' + w + (n === 1 ? '' : 's'); }
function nameOf(i) { var c = G.cars[i]; return c.human && !G.hot ? 'You' : c.name.split(' ')[0]; }

/* the race from behind my car (road3d.js) is the normal look: one extra file, fetched after the title stands. The flat table stays for a browser without WebGL, a missing or late file,
   a machine that is too slow for it (remembered for a week), and ?look=flat. ?look=3d = 3D however slow it is (tests) */
var LOOK3 = { film: /[?&]look=(film|night)/.test(location.search) || !/[?&]look=/.test(location.search) && lsGet('rr_look') !== 'day', force: /[?&]look=(3d|film|night)/.test(location.search), state: 'idle', wait: [] };   /* film: the new look (film3d.js), the standard. Classic = the bright day: chosen in the settings (rr_look 'day'), with ?look=3d, or by itself where the new look cannot run */
if (!/[?&]pools=0/.test(location.search)) window.RR_POOLS = 1;   /* ?pools=0: night and rain without the scans, only for the tests */
function noCard() { try { var g = document.createElement('canvas').getContext('webgl2'), x = g.getExtension('WEBGL_debug_renderer_info'), s = /swiftshader|llvmpipe|softpipe|software|basic render/i.test(String(g.getParameter(x ? x.UNMASKED_RENDERER_WEBGL : g.RENDERER))); g.getExtension('WEBGL_lose_context').loseContext(); return s; } catch (e) { return true; } }
function scans3(then) { if (!window.RR_POOLS || window.SCAN3DATA || /[?&]scan=0/.test(location.search)) return then(); var s = document.createElement('script'), go = function () { if (then) { then(); then = null; } }; s.src = 'models/scan3d.js'; s.onload = s.onerror = go; setTimeout(go, LOOK3.force ? 60000 : 8000); document.head.appendChild(s); }   /* the scanned people and grounds: only with the new light, film3d.js waits for them, 8 s at most; without them the drawn ones stand there */
function setLook(night) {   /* Settings > Look. The race goes on where it is, only the drawing changes */
  lsSet('rr_look', night ? 'night' : 'day'); LOOK3.film = night; if (LOOK3.state !== 'ready') return; var go = function () { if (LOOK3.film !== night) return; if (UI.busy) return setTimeout(go, 300); ROAD3D.look(night); };
  if (!night || window.NIGHT3) return go(); scans3(function () { var s = document.createElement('script'); s.src = 'models/film3d.js'; s.onload = function () { var N = window.NIGHT3; window.FILM3 = null; if (N) go(); }; s.onerror = function () { lsSet('rr_look', 'day'); LOOK3.film = false; if (!$('#modal').hidden && $('#lookT')) settings(); }; document.head.appendChild(s); });
}
if (/[?&]look=flat/.test(location.search) || !LOOK3.force && Date.now() - (+lsGet('rr_flat3') || 0) < 6048e5) LOOK3.state = 'flat';
function on3() { return !!(window.ROAD3D && ROAD3D.on); }
function load3() {
  if (LOOK3.state !== 'idle') return; LOOK3.state = 'loading'; var s = document.createElement('script'), done = function (st) { if (LOOK3.state !== 'loading') return; LOOK3.state = st; if (st === 'ready' && G) buildMap(); LOOK3.wait.splice(0).forEach(function (f) { f(); }); };
  if (LOOK3.film && !LOOK3.force && lsGet('rr_look') !== 'night' && noCard()) LOOK3.film = false;   /* no graphics card: Classic, unless the player asked for the new look */
  var road = function () { s.src = 'models/race3d.js'; s.onload = function () { if (LOOK3.state === 'flat') ROAD3D.hold = true; done('ready'); }; s.onerror = function () { done('flat'); }; setTimeout(function () { done('flat'); }, LOOK3.force ? 60000 : 6000); document.head.appendChild(s); };
  if (!LOOK3.film) return road(); scans3(function () { var fs = document.createElement('script'); fs.src = 'models/film3d.js'; fs.onload = road; fs.onerror = function () { LOOK3.film = false; road(); }; document.head.appendChild(fs); });
}
function wait3(f) {   /* a race begins when the road is there or will not come: true = f is called then */
  if (noAnim() || LOOK3.state === 'ready' || LOOK3.state === 'flat') return false; LOOK3.wait.push(f); load3(); if (LOOK3.wait.length === 1) sheet('<h2>To the start</h2><p>The road is being laid out.</p>', true); else LOOK3.wait.shift(); return true;
}

/* ---------- cards: one look everywhere (hand, dashboard, piles, in the air) ---------- */
function cardKind(x) { var u = upgId(x); return x === 'L' ? 's4' : u ? UPG[u].spon ? 'U spon' : (UPG[u].start ? 's' + UPG[u].sp : 'U') : x === 'H' ? 'H' : x === 'X' ? 'X' : 's' + x; }
function cardName(x) { var u = upgId(x); return u ? UPG[u].sn : x === 'H' ? 'Heat' : x === 'X' ? 'Stress' : ''; }
function cardText(x) {
  var u = upgId(x); if (u) return UPG[u].name + '. ' + UPG[u].txt;
  if (x === 'H') return 'Heat card. You cannot play it. Gear 1 or 2 puts it back in the engine.';
  if (x === 'X') return 'Stress card. When you play it, the next speed card of your deck counts.';
  return 'Speed card ' + x + '. Your car drives ' + x + '.';
}
function cardPic(x) { var u = upgId(x); return x === 'L' ? 's4' : u ? (UPG[u].start ? 's' + UPG[u].sp : 'U' + UPG[u].fam) : x === 'H' || x === 'X' ? x : 's' + x; }
function cardFace(x, v) {   /* v = the value a stress card turned into */
  var u = upgId(x), n = v != null ? v : u ? (UPG[u].full ? valOf(x) : UPG[u].sp) : x === 'H' ? '' : x === 'X' ? '?' : x, w = cardName(x);
  return pic(cardPic(x)) + (n === '' ? '' : '<b class="v' + (String(n).length > 2 ? ' v3' : '') + '">' + n + '</b>') + (w ? '<small>' + w + '</small>' : '');
}
function card(x, cls, v) { return x === 'back' ? '<span class="cd back ' + (cls || '') + '">' + pic('back') + '</span>' : '<span class="cd ' + cardKind(x) + ' ' + (cls || '') + '">' + cardFace(x, v) + '</span>'; }

/* ---------- my cockpit: gear stick, speedometer, engine with its heat cards and the gauge beside it, piles, the played cards ---------- */
function pile(cls, n, top, label) { return '<div class="pile ' + cls + '" aria-label="' + label + ': ' + plural(n, 'card') + '">' + (n ? card(top, n > 1 ? 'stack' : '') : '<span class="cd none"></span>') + '</div>'; }
var GXY = { 1: [25, 25], 2: [25, 75], 3: [75, 25], 4: [75, 75] };
function gate(gear, id) {   /* 1 and 3 up, 2 and 4 down; the stick stands in one of them */
  var h = '<div class="gate"' + (id ? ' id="gears"' : '') + '><i class="slotline"></i>'; for (var g = 1; g <= 4; g++) h += '<' + (id ? 'button' : 'span') + ' class="gb g' + g + '" data-g="' + g + '"><b>' + g + '</b></' + (id ? 'button' : 'span') + '>';
  return h + '<span class="knob g' + gear + '">' + gear + '</span></div>';
}
function setGate(gear, opts, from) {
  var kn = $('#gears .knob'), old = +kn.textContent; $('#gears').classList.toggle('idle', !opts);
  document.querySelectorAll('#gears .gb').forEach(function (b) { var g = +b.dataset.g, o = opts && opts.filter(function (x) { return x.g === g; })[0], em = b.querySelector('em'); b.className = 'gb g' + g + (g === gear ? ' on' : '') + (opts && !o ? ' far' : '') + (from === g && from !== gear ? ' was' : ''); b.onclick = null; b.setAttribute('aria-label', 'Gear ' + g + ': play ' + plural(g, 'card') + (o && o.cost ? ', costs ' + o.cost + ' heat' : '')); if (em) em.remove(); if (o && o.cost && g !== gear) b.insertAdjacentHTML('beforeend', '<em>' + pic('H') + (o.cost > 1 ? '<i>' + o.cost + '</i>' : '') + '</em>'); });
  kn.onpointerdown = null; kn.className = 'knob g' + gear; kn.textContent = gear; kn.style.left = kn.style.top = '';
  if (old !== gear && !noAnim() && !CALM) { var a = GXY[old], b = GXY[gear], f = function (x, y) { return { left: x + '%', top: y + '%' }; }; kn.animate(a[0] === b[0] ? [f(a[0], a[1]), f(b[0], b[1])] : [f(a[0], a[1]), f(a[0], 50), f(b[0], 50), f(b[0], b[1])], { duration: a[0] === b[0] ? 150 : 260, easing: 'cubic-bezier(.3,0,.2,1)' }); }
}
function engine(n) { var h = ''; for (var k = 0; k < n; k++) h += card('H'); return '<div class="engine' + (n <= 1 ? ' low' : '') + '" aria-label="Engine: ' + plural(n, 'heat card') + '"><div class="heat">' + h + '</div><b class="en">' + n + '</b></div>'; }
function thermo(n, max) { max = max || ENGINE0; return '<span class="thermo' + (n <= 1 ? ' hot' : '') + '"><i style="height:' + Math.round((1 - Math.min(max, n) / max) * 100) + '%"></i></span>'; }   /* spent heat rises in the glass */
function placesHtml(v, n) {   /* as many places as the gear */
  var h = ''; for (var k = 0; k < n; k++) { var c = v.cards[k]; h += '<span class="place">' + (c ? c.back ? card('back') : card(c.x, c.fresh ? 'turn' : '', c.x === 'X' ? c.v : null) : '') + '</span>'; } return h;
}
function sumOf(v) { var s = 0, any = 0; v.cards.forEach(function (c) { if (!c.back) { s += c.v; any = 1; } }); return any ? s + (v.adr || 0) : null; }
function setDial(s) {   /* the needle shows my total, the red part begins above the next corner's limit */
  var e = $('#sum'), n = s == null || s === '' ? 0 : parseInt(s, 10), at = Math.round(UI.vis[UI.seat].p), nc = nextCorner(at); if (nc && at + nc.d > total(G)) nc = null;   /* no limits after the line */
  var over = nc && s !== '' && s != null && n > nc.limit && (isWide() || n >= nc.d); e.textContent = s == null ? '' : s; $('#needle').style.transform = 'rotate(' + dialA(n) + 'deg)'; $('#dRed').setAttribute('d', nc && nc.limit < DMAX ? dialRed(nc.limit) : ''); $('.dial').classList.toggle('over', !!over); $('.dial').setAttribute('aria-label', 'Speed ' + (s || 0) + (nc ? ', next corner limit ' + nc.limit : ''));
}
/* o: {gear, from, opts (choosing), places, sum, acts (html of the buttons)} */
function drawMat(o) {
  var i = UI.seat, v = UI.vis[i]; o = o || UI.matO || {}; UI.matO = o;
  var g = o.gear || v.gear, n = o.places != null ? o.places : Math.max(v.cards.length, 0), s = o.sum != null ? o.sum : sumOf(v), hd = '<b class="sum" id="sum"></b>';
  if (!$('#gears')) $('#mat').innerHTML = '<div class="gw">' + gate(g, 1) + '</div><p id="why"></p><div class="dial" role="img">' + dialSvg() + hd + '</div><div class="store" id="store"></div><div class="play"><div class="places" id="table"></div><div class="acts" id="acts"></div></div>';
  $('#foot').style.setProperty('--cc', COLS[G.cars[i].col].hex); setGate(g, o.opts, o.from); setDial(s);
  var en = Math.max(0, v.eng - (o.paid || 0)), st = $('#store'), fill = st.querySelector('.thermo i'), was = fill && fill.style.height; st.innerHTML = pile('deck', v.deck, 'back', 'Draw pile') + engine(en) + thermo(en, v.max) + pile('disc', v.disc, v.top || 'back', 'Discard pile');
  if (was && !noAnim()) { fill = st.querySelector('.thermo i'); var to = fill && fill.style.height; if (fill && to !== was) fill.animate([{ height: was }, { height: to }], { duration: 500, easing: 'ease-out' }); }
  $('#table').innerHTML = o.cards || placesHtml(v, n); var ac = $('#acts'); if (ac.parentNode !== $('#line')) $('#line').prepend(ac); var di = $('#mat .dial'), pl = $('#mat .play'); if (phone() !== (di.parentNode === pl)) phone() ? pl.append(di) : $('#store').before(di);   /* phone: my speed lies in one tray with its cards */ ac.innerHTML = o.acts || ''; $('#foot').classList.toggle('done', !o.opts && !n);
}
/* a card that leaves my hand leaves its place empty: the others lie still until cards are drawn or a new turn begins (UI.places = null) */
function handPlaces(H) {
  var P = UI.places, at, k = 0; if (P && P.seat === UI.seat) {
    if (UI.lost) { at = []; P.ids.forEach(function (x, i) { if (x != null) at.push(i); }); UI.lost.forEach(function (j) { P.ids[at[j]] = null; }); }
    P.ids = P.ids.map(function (x) { return x != null && x === H[k] ? (k++, x) : null; });
  }
  UI.lost = null; if (!P || P.seat !== UI.seat || k < H.length) UI.places = P = { seat: UI.seat, ids: H.slice() }; return P.ids;
}
function drawHand(o) {   /* o: {sel: indexes lying in front of me (choosing) or raised (throwing away), raise, dead(x)} */
  o = o || {}; var v = UI.vis[UI.seat], sel = o.sel || [], h = '', j = -1, ids = handPlaces(v.hand || []);
  ids.forEach(function (x) {
    if (x != null) j++; if (x == null || (sel.indexOf(j) >= 0 && !o.raise)) { h += '<span class="gap"></span>'; return; }
    h += '<button class="cd ' + cardKind(x) + (o.live ? ((x === 'H' || (o.raise && x === 'X')) && !(o.raise && x === o.may) ? ' dead' : '') : ' still') + (o.lit && !(x === 'H' || (o.raise && x === 'X')) || o.raise && x === o.may ? ' lit' : '') + (sel.indexOf(j) >= 0 ? ' up' : '') + (o.hint && o.hint.indexOf(j) >= 0 ? ' hint' : '') + '" data-i="' + j + '" aria-label="' + esc(cardText(x)) + '">' + cardFace(x) + '</button>';
  });
  $('#hand').style.setProperty('--n', Math.max(7, ids.length)); $('#hand').innerHTML = h;
}
function say(t, cls, brief) {   /* the first sentence is the order (or the news), what follows stands small under it. A phone shows the order alone (brief: its shorter form), a tap on it says the rest */
  var m = $('#msg'), k = /^(.+?[.!?]) (.+)$/.exec(t || ''); m._more = brief ? t : k ? k[2] : ''; if (phone()) { if ($('#why')) $('#why').textContent = k ? k[2] : ''; if (brief || k && cls !== 'warn') { t = brief || k[1]; k = null; } } if (m.textContent !== t) m._at = performance.now(), m.innerHTML = k ? '<span>' + esc(k[1]) + ' <small>' + esc(k[2]) + '</small></span>' : esc(t); m.className = cls || ''; signsClear(); if (G && MAP.cam && MAP.tags.length && !on3()) drawTags(); }   /* the message has a new size: the notes step off it */
function signsClear() { if (on3()) return;   /* a corner sign whose number lies behind the message or the dashboard is not drawn half: the note on the road says the limit */
  var m = $('#msg').getBoundingClientRect(), b = $('#mapw').getBoundingClientRect(), over = [m, $('#race').getBoundingClientRect(), $('#menuB').getBoundingClientRect()].concat([].map.call(document.querySelectorAll('#line .btn'), function (e) { return e.getBoundingClientRect(); })); document.querySelectorAll('#mSigns .sign').forEach(function (e) { var w = e.querySelector('text'); if (!w) return; var r = (e.querySelector('rect') && !e.querySelector('.sh') ? e.querySelector('rect') : w).getBoundingClientRect(); e.style.visibility = r.bottom > b.bottom || r.left < b.left + 6 || r.right > b.right - 6 || r.top < b.top + 6 || over.some(function (o) { return o.width && r.right > o.left - 6 && r.left < o.right + 6 && r.bottom > o.top - 6 && r.top < o.bottom + 6; }) ? 'hidden' : ''; });   /* nor one that the screen edge or the top bar would cut */
}

/* the places as the cars stand on the table now; the engine may already be further in the round */
function laneRank(v) { var l = v.lane || 0; return l > 1.5 ? -Math.round(l) : Math.round(l); }   /* a car beside the road goes first */
function seenRank() {
  var r = rankList(G), end = total(G), V = UI.vis;
  return r.slice().sort(function (a, b) { var x = V[a], y = V[b]; return (x.p >= end && y.p >= end ? 0 : Math.round(y.p) - Math.round(x.p) || laneRank(x) - laneRank(y)) || r.indexOf(a) - r.indexOf(b); });
}
function ranks() { var k = seenRank().join(); if (k !== UI.rankK) { UI.rankK = k; drawRivals(); where(); } drawRace(); }

/* ---------- the rivals: people at the edge of the place. Built once, then only what changes is touched ---------- */
function drawRivals() {
  if (!G) return; drawRace(); $('#game').classList.toggle('his', UI.act >= 0 && UI.act !== UI.seat); var R = G.cars.filter(function (c) { return c.i !== UI.seat; }), key = UI.seat + ':' + UI.rtok0 + ':' + R.map(function (c) { return c.i + c.name; }).join(), rank = seenRank();
  if ($('#rivals')._k !== key) {
    $('#rivals')._k = key; var h = [[], []]; R.forEach(function (c, k) { h[k % 2].push('<button class="rm' + (c.legend ? ' auto' : '') + '" id="m' + c.i + '" data-car="' + c.i + '" style="--cc:' + COLS[c.col].hex + '"><span class="por">' + face(c.drv, COLS[c.col].hex) + '</span><b class="who">' + esc(nameOf(c.i)) + '</b><span class="mini"><span class="knob"></span>' + (c.legend ? '' : '<span class="tw"></span>') + '</span><i class="rk"></i><span class="places"></span></button>'); });
    $('#riv0').innerHTML = h[0].join(''); $('#riv1').innerHTML = h[1].join(''); $('#game').classList.toggle('solo', !R.length); $('#game').classList.toggle('many', R.length > 5);
  }
  R.forEach(function (c) {
    var e = $('#m' + c.i), v = UI.vis[c.i], s = sumOf(v), tw = e.querySelector('.tw'), n = v.eng, t = tw && tw.firstChild; e.className = 'rm' + (c.legend ? ' auto' : '') + (UI.act === c.i ? ' act' : '') + (v.gone ? ' home' : '') + (v.ready ? ' ready' : ''); e.dataset.mood = v.mood || '';
    e.setAttribute('aria-label', nameOf(c.i) + ', ' + ord(rank.indexOf(c.i) + 1) + ': gear ' + v.gear + ', ' + plural(v.eng, 'heat card')); e.querySelector('.knob').textContent = v.gear; e.querySelector('.rk').textContent = ord(rank.indexOf(c.i) + 1);
    if (tw && !t) { tw.innerHTML = thermo(n, v.max); } else if (tw) { t.className = 'thermo' + (n <= 1 ? ' hot' : ''); t.firstChild.style.height = Math.round((1 - Math.min(v.max, n) / v.max) * 100) + '%'; }
    e.querySelector('.places').innerHTML = v.cards.length ? placesHtml(v, v.cards.length) + (s != null ? '<b class="sum">' + s + (v.extra ? '<small>+' + v.extra + '</small>' : '') + '</b>' : '') : v.ready ? card('back') : '';
  });
}
function rivalMat(i) {   /* a rival's whole table, in the window that opens when I tap his face */
  var c = G.cars[i], v = UI.vis[i]; return '<div class="rmat" style="--cc:' + COLS[c.col].hex + '"><span class="por">' + face(c.drv, COLS[c.col].hex) + '</span>' + (c.legend ? '' : gate(v.gear) + '<div class="store">' + pile('deck', v.deck, 'back', 'Draw pile') + engine(v.eng) + thermo(v.eng, v.max) + pile('disc', v.disc, v.top || 'back', 'Discard pile') + '</div>') + '</div>';
}

/* ---------- a card in the air: the same card, from its place to its place ---------- */
function rectOf(x) { var e = typeof x === 'string' ? $(x) : x; if (!e) return null; var r = e.getBoundingClientRect ? e.getBoundingClientRect() : e; return r.width ? r : null; }
function fly(x, from, to, ms) {
  var a = rectOf(from), b = rectOf(to); if (!a || !b || noAnim()) return Promise.resolve();
  var d = document.createElement('div'); d.className = 'flyc'; d.innerHTML = card(x); d.style.cssText = 'left:' + a.left + 'px;top:' + a.top + 'px;--cw:' + a.width + 'px;width:' + a.width + 'px'; document.body.appendChild(d);
  var T = (ms || 550) * paceK(), big = b.width > a.width * 1.7, k = big ? 1 : b.width / a.width, dx = b.left + (big ? (b.width - a.width) / 2 : 0) - a.left, dy = b.top - a.top;
  d.animate([{ transform: 'none' }, { transform: 'translate(' + dx * .5 + 'px,' + (dy * .5 - 26) + 'px) scale(' + (1 + k) / 2 * 1.1 + ')', offset: .5 }, { transform: 'translate(' + dx + 'px,' + dy + 'px) scale(' + k + ')' }], { duration: T, easing: 'cubic-bezier(.35,0,.25,1)', fill: 'forwards' });
  return new Promise(function (r) { setTimeout(function () { d.remove(); r(); }, T); });
}

/* ================= the road and its marks: SVG over the painted land, the same picture units (world.js) ================= */
var MAP = { cam: null, W: 1, H: 1, tags: [], ghost: null, ring: -1 };
function sp(p, lane) { var q = T(G).space(p, lane); q.y *= K; return q; }
function atp(p) { var q = T(G).at(p * T(G).seg); q.y *= K; return q; }
function pathD(a, b, lane) { var d = '', n = Math.max(1, Math.ceil((b - a) * 4)); for (var k = 0; k <= n; k++) { var q = sp(a + (b - a) * k / n, lane); d += (k ? 'L' : 'M') + q.x.toFixed(1) + ' ' + q.y.toFixed(1); } return d; }
function signXY(tk, k) {   /* the limit sign stands beside the road, on the side with more room */
  var q = tk.at(k.idx * tk.seg), best = null, edge = TRACKDEFS[tk.id].exp ? 170 : 50;
  [1, -1].forEach(function (d) { var x = q.x + Math.sin(q.a) * 112 * d, y = q.y - Math.cos(q.a) * 112 * d, m = 1e9; for (var i = 0; i < tk.dense.length; i += 3) m = Math.min(m, Math.hypot(tk.dense[i][0] - x, tk.dense[i][1] - y)); if (x < edge || x > 2000 - edge || y < 50 || y > 1130) m -= 400; if (!best || m > best.m + 4) best = { x: x, y: y * K, m: m, qx: q.x, qy: q.y * K }; });
  return best;
}
function inChic(G, idx) { var L = T(G).list; return (TRACKDEFS[G.track].chic || []).some(function (q) { return L[q[0]].idx === idx || L[q[1]].idx === idx; }); }   /* blue signs: two lines that belong together */
function postOf(k, id) { var p = TRACKDEFS[id || G.track].post; return p ? p[k] : String.fromCharCode(65 + k); }   /* full race: the letter on the post, '' = none */
function cornerName(k, id) { return postOf(k, id) || String(k + 1); }   /* in words, the same on every page; a corner without a letter goes by its number */
function buildMap() {
  var tk = T(G), h = ''; MAP.flagAt = UI.stage && UI.stage.goal && UI.stage.goal < tk.N ? UI.stage.goal : 0;
  if (MAP.flagAt) { var fa = atp(MAP.flagAt); h += '<path d="M0-64V64" stroke="#ffd35a" stroke-width="16" transform="translate(' + fa.x + ' ' + fa.y + ') scale(1 ' + K + ') rotate(' + fa.a * 57.2958 + ')"/>'; }
  h += '<g id="mTrail" fill="none" stroke-linecap="round"></g><g id="mPath" fill="none" stroke-linecap="round"></g><g id="mGhost"></g><g id="mSigns"></g><g id="mCars"></g>'; $('#map').innerHTML = h;
  var sg = tk.list.map(function (k) { var p = signXY(tk, k); return '<g class="sign" data-x="' + p.x + '" data-y="' + p.y + '" data-idx="' + k.idx + '"><path d="M0 2V-40" stroke="#fff2d6" stroke-width="7"/><g class="sh"><circle cy="-62" r="33" fill="#fffaf0" stroke="' + (inChic(G, k.idx) ? '#2f7be0' : '#dd3f28') + '" stroke-width="10"/><text y="-46" text-anchor="middle" font-size="46" font-weight="700" fill="#2a2140">' + (climit(G, k.limit) + (roadAt(G, k.idx).lim || 0)) + '</text></g>' + (G.full && postOf(tk.list.indexOf(k)) ? '<rect x="-21" y="-27" width="42" height="30" rx="7" fill="#2a2140" stroke="#fffaf0" stroke-width="3"/><text y="-4" text-anchor="middle" font-size="24" font-weight="700" fill="#fffaf0">' + postOf(tk.list.indexOf(k)) + '</text>' : '') + '</g>'; }).join('');
  var fq = tk.at(MAP.flagAt * tk.seg), side = MAP.flagAt ? -1 : 1; sg += '<g class="sign" data-x="' + (fq.x - Math.sin(fq.a) * 88 * side) + '" data-y="' + (fq.y + Math.cos(fq.a) * 88 * side) * K + '"><path d="M0 4V-100" stroke="#4a2a3c" stroke-width="6"/><g class="fl"><path d="M3-100H69V-58H3Z" fill="#fffaf0"/>' + [0, 1, 2, 3, 4, 5].map(function (i) { return [0, 1, 2, 3].map(function (j) { return MAP.flagAt && (i || j) ? '' : MAP.flagAt ? '<path d="M3-100H69V-58H3Z" fill="#ffd35a"/>' : (i + j) % 2 ? '' : '<path d="M' + (3 + i * 11) + ' ' + (-100 + j * 10.5) + 'h11v10.5h-11z" fill="#2a2140"/>'; }).join(''); }).join('') + '</g></g>';
  $('#mSigns').innerHTML = tk.list.map(function (k) { var p = signXY(tk, k); return '<g class="sign" data-x="' + p.x + '" data-y="' + p.y + '"><path d="M0 0L-52 31" stroke="#342260" stroke-opacity=".34" stroke-width="7"/></g>'; }).join('') + sg;
  fullMap(); $('#mCars').innerHTML = G.cars.map(function (c) { return '<ellipse class="car" id="car' + c.i + '" data-car="' + c.i + '" rx="50" ry="34" fill="#fff" fill-opacity="0"/>'; }).join('');   /* where a car can be tapped; its body is drawn in live.js */
  var P = tk.dense.map(function (p) { return [p[0], p[1] * K]; }), X = P.map(function (p) { return p[0]; }), Y = P.map(function (p) { return p[1]; }), mm = Math.min, mx = Math.max; MAP.box = [mm.apply(0, X) - 82, mm.apply(0, Y) - 66, mx.apply(0, X) + 82, mx.apply(0, Y) + 62]; if (window.ROAD3D) ROAD3D.race();
  sizeMap();
}
function laneFor(i, s) { var me = G.cars[i]; if (me.legend && me.pos === s && (me.side || me.across)) return laneOf(me); var N = T(G).N, used = {}; UI.vis.forEach(function (v, k) { if (k !== i && !v.gone && Math.round(v.dest != null ? v.dest : v.p) % N === s % N) used[v.dest != null ? v.destLane : v.lane] = 1; }); return used[0] ? 1 : 0; }
function carXY(i) { var v = UI.vis[i], a = sp(v.p, 0), b = sp(v.p, 1), l = v.lane || 0; return { x: a.x + (b.x - a.x) * l, y: a.y + (b.y - a.y) * l, a: a.a }; }
function placeCar(i, driving) {   /* driving: live.js draws the car, its tap area follows at the end */
  var e = $('#car' + i), v = UI.vis[i]; if (!e) return; if (v.gone) { e.style.display = 'none'; return stillLive(); } e.style.display = ''; if (on3()) { v.ox = v.oy = 0; return driving ? CALM && drawLive(0) : stillLive(); } if (overview()) spread(); else v.ox = v.oy = 0;
  if (driving) { if (CALM) drawLive(0); return; } var q = carXY(i), k = carK(); e.setAttribute('cx', (q.x + (v.ox || 0)).toFixed(1)); e.setAttribute('cy', (q.y + (v.oy || 0) - 8).toFixed(1)); e.setAttribute('rx', 48 * k); e.setAttribute('ry', 32 * k); stillLive();
}
function carK() { return MAP.cam ? Math.max(1.02, 38 / (96 * MAP.cam.s)) : 1.02; }
function overview() { return UI.whole && !isWide() && !!MAP.cam; }
function spread() {   /* the whole track on a phone: cars that would lie on each other step apart */
  var P = []; UI.vis.forEach(function (v, i) { if (!v.gone) { var q = carXY(i); P.push({ v: v, x: q.x, y: q.y, x0: q.x, y0: q.y }); } });
  var min = 30 / MAP.cam.s;
  for (var n = 0; n < 12; n++) for (var i = 0; i < P.length; i++) for (var j = i + 1; j < P.length; j++) {
    var dx = P[j].x - P[i].x, dy = P[j].y - P[i].y, d = Math.hypot(dx, dy); if (d >= min) continue; if (d < 1) { dx = 0; dy = d = 1; }
    var k = (min - d) / 2 / d; P[i].x -= dx * k; P[i].y -= dy * k; P[j].x += dx * k; P[j].y += dy * k;
  }
  P.forEach(function (p) { p.v.ox = p.x - p.x0; p.v.oy = p.y - p.y0; });
}
function ringCar(i) { MAP.ring = i; }

/* ---------- the camera: the whole circuit on a wide screen, my stretch on a phone. It moves only when something is off screen ---------- */
function sizeMap() {
  var r = $('#mapw').getBoundingClientRect(); MAP.W = Math.max(50, r.width); MAP.H = Math.max(50, r.height); if (!G) return; var w = isWide(); if (w) { MAP.pt = 58; MAP.pb = 66; } else pads(); MAP.px = w ? Math.max(104, MAP.W * .066) : 0;
  if (on3()) { paintDash(); setCam(wholeCam()); return ROAD3D.size(); }
  liveSize(); paintDash(); landFor(!$('#title').hidden ? gridCam().s : w ? wholeCam().s : zoom()); lookAtMe(true);
}
function landFor(s) {   /* paint the land when the circuit or the size is new, sharp for this screen but never above 13 million pixels */
  var q = Math.min(s * Math.min(3, window.devicePixelRatio || 1), Math.sqrt(13e6 / WORLD.w / WORLD.h)), cv = $('#land'); if (cv._t === T(G) && Math.abs(cv._q / q - 1) < .06) return; paintWorld(cv, T(G), q); cv._t = T(G); cv._q = q;
}
function isWide() { return matchMedia('(min-width:900px) and (min-aspect-ratio:5/4)').matches; }   /* the same line as in head.html */
function wholeCam() { var b = MAP.box, w = isWide(), px = w ? MAP.px : 6, pt = w ? MAP.pt : MAP.pt + 6, s = Math.min((MAP.W - px * 2) / (b[2] - b[0]), (MAP.H - pt - MAP.pb) / (b[3] - b[1])); return { x: (b[0] + b[2]) / 2, y: w ? b[3] + MAP.pb / s - MAP.H / 2 / s : (b[1] + b[3]) / 2 + (MAP.pb - pt) / 2 / s, s: s }; }
function zoom() { return Math.max(50, MAP.W / 7.6) / T(G).seg; }   /* the phone's one and only scale: about eight spaces wide. The table never grows or shrinks by itself */
function frameOf(pts, must) {   /* centre the points in the free part of the screen; must = the point that has to be on screen */
  var x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9, s = zoom(), hw = MAP.W / 2 / s, hh = (MAP.H - MAP.pt - MAP.pb) / 2 / s, off = (MAP.pb - MAP.pt) / 2 / s, px = 38 / s, py = 30 / s; pts.forEach(function (p) { x0 = Math.min(x0, p.x); y0 = Math.min(y0, p.y); x1 = Math.max(x1, p.x); y1 = Math.max(y1, p.y); });
  var keep = function (v, m, h, p) { return Math.max(m - h + p, Math.min(m + h - p, v)); }, cl = function (v, a, b) { return a > b ? (a + b) / 2 : Math.max(a, Math.min(b, v)); }, H = MAP.H / 2 / s;
  return { x: cl(keep((x0 + x1) / 2, must.x, hw, px), WORLD.x0 + hw, WORLD.x0 + WORLD.w - hw), y: cl(keep((y0 + y1) / 2, must.y, hh, py) + off, WORLD.y0 + H, WORLD.y0 + WORLD.h - H), s: s };
}
function setCam(c, ms) {
  if (on3()) { MAP.cam = c; UI.vis.forEach(function (v, i) { placeCar(i); }); return Promise.resolve(); }
  var a = MAP.cam, b = c; if (MAP.raf) { cancelAnimationFrame(MAP.raf); MAP.raf = 0; if (MAP.camDone) { MAP.camDone(); MAP.camDone = null; } }
  if (!a || !ms || noAnim()) { applyCam(b); return Promise.resolve(); }
  return new Promise(function (res) { var t0 = performance.now(), T0 = ms * paceK(); MAP.camDone = res; (function f(now) { var t = Math.min(1, (performance.now() - t0) / T0), e = t * t * (3 - 2 * t); applyCam({ x: a.x + (b.x - a.x) * e, y: a.y + (b.y - a.y) * e, s: a.s + (b.s - a.s) * e }); if (t < 1) MAP.raf = requestAnimationFrame(f); else { MAP.raf = 0; MAP.camDone = null; res(); } })(); });
}
function applyCam(c) {
  MAP.cam = c; var w = MAP.W / c.s, h = MAP.H / c.s, l = $('#land'); $('#map').setAttribute('viewBox', (c.x - w / 2).toFixed(1) + ' ' + (c.y - h / 2).toFixed(1) + ' ' + w.toFixed(1) + ' ' + h.toFixed(1));
  l.style.transform = 'translate(' + ((WORLD.x0 - c.x) * c.s + MAP.W / 2).toFixed(2) + 'px,' + ((WORLD.y0 - c.y) * c.s + MAP.H / 2).toFixed(2) + 'px) scale(' + c.s / l._q + ')';
  var ks = signK(c.s); document.querySelectorAll('#mSigns .sign').forEach(function (e) { e.setAttribute('transform', 'translate(' + e.dataset.x + ' ' + e.dataset.y + ') scale(' + ks.toFixed(3) + ')'); });
  UI.vis.forEach(function (v, i) { placeCar(i); });
  drawTags(); signsClear();
}
function signK(s) { return Math.max(1, 19 / (36 * s)); }   /* a sign is never smaller than 38 px */
function seen(q, pad) { var c = MAP.cam, y = (q.y - c.y) * c.s; return Math.abs(q.x - c.x) * c.s < MAP.W / 2 - pad && y > -MAP.H / 2 + MAP.pt + pad - 14 && y < MAP.H / 2 - MAP.pb - pad + 14; }
function myStretch(i) {   /* my car, the road I can reach next and the next corner */
  var v = UI.vis[i], tk = T(G), pts = [carXY(i)], nc = nextCorner(Math.round(v.p)), far = Math.max(5, Math.min(9, nc ? nc.d + 2 : 6)); for (var k = 1; k <= far; k++) pts.push(sp(v.p + k, 0));
  if (nc && nc.d <= 10) { var kk = cornerAt((Math.round(v.p) + nc.d) % tk.N); if (kk) { var sg = signXY(tk, kk); pts.push({ x: sg.x, y: sg.y - 95 * signK(zoom()) }); } }
  return frameOf(pts, pts[0]);
}
function cornerAt(idx) { return T(G).list.filter(function (q) { return q.idx === idx; })[0]; }
function lookAtMe(cut) { if (!$('#title').hidden) return setCam(gridCam(), 0); if (!G || !UI.vis[UI.seat]) return Promise.resolve(); return setCam(isWide() || UI.whole ? wholeCam() : myStretch(UI.seat), cut ? 0 : 700); }
function stretch(a, b) { var pts = []; for (var k = a; k <= b; k++) pts.push(sp(k, 0)); return pts; }
function lookAt(a, b, ms) {   /* a car on space a will drive to b. Before it starts: one pan if anything is off screen. ms = it is driving now: glide along if its goal is off screen */
  if (isWide() || UI.whole) return Promise.resolve(); var pts = stretch(a, Math.max(a, b)); if (pts.every(function (q) { return seen(q, 26); })) return Promise.resolve();
  if (ms) return setCam(frameOf(pts, pts[pts.length - 1]), ms); return seen(pts[0], 12) && !fits(pts) ? Promise.resolve() : setCam(frameOf(pts, pts[0]), 700);
}
function peek(a, b) {   /* before a move: show as far towards b as the view allows, my car (at a) stays on screen */
  if (isWide() || UI.whole) return Promise.resolve(); var pts = stretch(a, Math.max(a, b)); return pts.every(function (q) { return seen(q, 26); }) ? Promise.resolve() : setCam(frameOf(pts, pts[0]), 500);
}
function fits(pts) { var x = pts.map(function (p) { return p.x; }), y = pts.map(function (p) { return p.y; }), s = zoom(); return (Math.max.apply(null, x) - Math.min.apply(null, x)) * s < MAP.W - 60 && (Math.max.apply(null, y) - Math.min.apply(null, y)) * s < MAP.H - MAP.pt - MAP.pb - 30; }
function nextCorner(pos) { var tk = T(G), N = tk.N; for (var d = 1; d <= N; d++) { var l = tk.corners[(pos + d) % N]; if (l) return { d: d, limit: climit(G, l) + (roadAt(G, (pos + d) % N).lim || 0), p: pos + d }; } return null; }

/* ---------- notes on the board: what a corner costs, names. They follow the camera and keep clear of the edges ---------- */
function drawTags() {
  if (on3()) return ROAD3D.tags();
  var c = MAP.cam, box = $('#tags'); if (!c || !G) return; var list = overview() ? nextOnly() : MAP.tags.slice(), h = '';
  list.forEach(function (t, k) { h += '<span class="tag ' + (t.cls || '') + '" data-k="' + k + '">' + esc(t.txt) + '</span>'; }); if (box._h !== h) { box.innerHTML = h; box._h = h; }
  var mb = $('#mapB'), put = mb.offsetWidth ? [{ x: mb.offsetLeft, y: mb.offsetTop, w: mb.offsetWidth, h: mb.offsetHeight }] : [], low = MAP.pb, top = MAP.pt + (isWide() ? -8 : 10), ks = signK(c.s) * c.s, side = isWide() ? MAP.px : 5;
  if (list.length && list[0].idx != null && UI.vis[UI.seat] && !UI.vis[UI.seat].gone) { var me = carXY(UI.seat), cw = 50 * carK() * c.s, mx = (me.x - c.x) * c.s + MAP.W / 2, my = (me.y - c.y) * c.s + MAP.H / 2; put.push({ x: mx - cw, y: my - cw * .7, w: cw * 2, h: cw * 1.4 }); }   /* a price never hides my car */
  var mr = $('#mapw').getBoundingClientRect(); document.querySelectorAll('.rm, .rm .who, #mSigns .sign, #msg, #acts > *, #againB').forEach(function (e) { var r = e.getBoundingClientRect(); if (r.width && r.right > mr.left && r.left < mr.right && r.bottom > mr.top && r.top < mr.bottom) put.push({ x: r.left - mr.left, y: r.top - mr.top, w: r.width, h: r.height }); });
  list.forEach(function (t, k) {
    var e = box.children[k], w = e.offsetWidth, hh = e.offsetHeight, r = 38 * ks + 7, sx = 0, sy = t.dy || 0, up = t.side ? -62 * ks : 0; if (t.side) { if (Math.abs(t.side[0]) > Math.abs(t.side[1])) sx = (r + w / 2) * Math.sign(t.side[0]); else sy = (r + hh / 2) * Math.sign(t.side[1]); }
    var x = (t.x - c.x) * c.s + MAP.W / 2 + sx - w / 2, y = (t.y - c.y) * c.s + MAP.H / 2 + up + sy - hh / 2;
    if (sx && Math.max(side - x, x + w - MAP.W + side) > (isWide() ? r : 4)) y -= r + hh / 2;   /* no room beside the sign: over it */
    x = Math.max(side, Math.min(MAP.W - w - side, x)); y = Math.max(top, Math.min(MAP.H - hh - low, y));
    var free = function (u, v) { return u >= side && u <= MAP.W - w - side && v >= top && v <= MAP.H - hh - low && !put.some(function (r) { return u < r.x + r.w + 4 && u + w > r.x - 4 && v < r.y + r.h + 3 && v + hh > r.y - 3; }); }, xs = [x], ys = [y], best = 1e9, x0 = x, y0 = y; put.forEach(function (r) { xs.push(r.x - w - 6, r.x + r.w + 6); ys.push(r.y + r.h + 4, r.y - hh - 4); }); for (var gx = side; gx <= MAP.W - w - side; gx += 40) xs.push(gx); for (var gy = top; gy <= MAP.H - hh - low; gy += 24) ys.push(gy); xs.forEach(function (u) { ys.forEach(function (v) { var d = Math.abs(u - x0) + Math.abs(v - y0); if (d < best && free(u, v)) { best = d; x = u; y = v; } }); });   /* the nearest free spot; stepping down one thing at a time ended on my car */
    put.push({ x: x, y: y, w: w, h: hh }); e.style.translate = Math.round(x) + 'px ' + Math.round(y) + 'px'; e.style.visibility = (t.x - c.x) * c.s + MAP.W / 2 < -260 || (t.x - c.x) * c.s > MAP.W / 2 + 260 || (t.y - c.y) * c.s + MAP.H / 2 < -260 || (t.y - c.y) * c.s > MAP.H / 2 + 260 ? 'hidden' : '';
  });
}
function nextOnly() {   /* overview: only the next corner's limit is named */
  var pos = Math.round(UI.vis[UI.seat].p), nc = nextCorner(pos), k = nc && T(G).list.filter(function (z) { return z.idx === (pos + nc.d) % T(G).N; })[0]; return k ? [cornerTag(k, 'Limit ' + nc.limit, 'name')] : [];
}
function cornerTag(k, txt, cls) { var p = signXY(T(G), k); return { x: p.x, y: p.y, side: [p.x - p.qx, p.y - p.qy], txt: txt, cls: cls, idx: k.idx }; }   /* beside the sign, on the side away from the road */
function carTag(i, txt, cls) { var q = carXY(i); return { x: q.x, y: q.y, dy: -46 * Math.max(1, carK() * MAP.cam.s), txt: txt, cls: cls }; }
function setTags(a) { MAP.tags = a || []; drawTags(); document.querySelectorAll('#mSigns .sign.lit').forEach(function (e) { e.classList.remove('lit'); }); MAP.tags.forEach(function (t) { if (t.idx != null && t.cls && t.cls !== 'name') { var e = $('#mSigns .sign[data-idx="' + t.idx + '"]'); if (e) e.classList.add('lit'); } }); }
/* the ghost: where my car would stop, with the road it would take. p = {i, from, to, stop (spin), label} */
function ghost(p) {
  var g = $('#mGhost'), pa = $('#mPath'); if (!g) return; MAP.ghost = p; if (!p || p.to <= p.from) { MAP.ghost = null; g.innerHTML = ''; pa.innerHTML = ''; return stillLive(); }
  var ln = laneFor(p.i, p.to), q = sp(p.to, ln), d = pathD(p.from + .55, p.to - .3, ln), seg = T(G).seg; p.x = q.x; p.y = q.y; p.a = q.a;
  pa.innerHTML = '<path class="way" d="' + d + '" stroke="#fffaf0" stroke-width="11" stroke-dasharray="1 27"/>';
  g.innerHTML = '<g transform="translate(' + q.x + ' ' + q.y + ') scale(1 ' + K + ') rotate(' + q.a * 57.2958 + ')"' + (p.tap ? ' class="gtap" id="ghostCar"' : '') + '><rect x="' + (-seg / 2 - 2) + '" y="-30" width="' + (seg + 2) + '" height="60" rx="10" fill="#fffaf0" fill-opacity=".34" stroke="#fffaf0" stroke-width="6"/></g>'; stillLive();
}
function trail(i, a, b) { if (b <= a) return; if (on3()) return ROAD3D.trail(i, a, b); $('#mTrail').insertAdjacentHTML('beforeend', '<path d="' + pathD(a, b, UI.vis[i].lane ? 1 : 0) + '" stroke="' + COLS[G.cars[i].col].hex + '" stroke-width="12" opacity=".5"/>'); }
function clearTrails() { if (on3()) ROAD3D.untrail(); if ($('#mTrail')) $('#mTrail').innerHTML = ''; }
function follow(i) {   /* phone: the camera may not run ahead of my moving car */
  var c = MAP.cam; if (!c || on3() || isWide() || UI.whole) return; var q = carXY(i), hw = (MAP.W / 2 - 46) / c.s, up = (MAP.H / 2 - MAP.pt - 16) / c.s, dn = (MAP.H / 2 - MAP.pb - 16) / c.s;
  var x = Math.max(q.x - hw, Math.min(q.x + hw, c.x)), y = Math.max(q.y - dn, Math.min(q.y + up, c.y)); if (x !== c.x || y !== c.y) applyCam({ x: x, y: y, s: c.s });
}
/* the car drives along the road, one even move */
function drive(i, to, ms) {
  var v = UI.vis[i], from = v.p, l0 = v.lane || 0, l1 = laneFor(i, to), D = Math.abs(to - from); if (noAnim() || !D) { v.p = to; v.lane = l1; placeCar(i); ranks(); return Promise.resolve(); }
  v.dest = to; v.destLane = l1; return new Promise(function (res) { var x = 0, t = performance.now(), tick = 0; (function f() {
    var n = performance.now(), p0 = v.p, dt = n - t; x = Math.min(1, x + dt / (ms * paceK())); t = n; var e = x < .5 ? 2 * x * x : 1 - 2 * (1 - x) * (1 - x); v.p = from + (to - from) * e; v.lane = l0 + (l1 - l0) * Math.min(1, e * 1.5); if (dt > 0) v.spd = (v.p - p0) / dt;   /* spaces per ms: leaning, dust and exhaust follow it */
    if (Math.floor(e * D) > tick) { tick = Math.floor(e * D); if (i === UI.seat) sfx('tick'); }
    if (x >= 1) { v.p = to; v.lane = l1; v.spd = 0; delete v.dest; } placeCar(i, x < 1); ranks(); if (i === UI.seat) follow(i); if (x < 1) requestAnimationFrame(f); else res(); })(); });
}
