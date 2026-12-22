// ===================== the guided first game's lessons, and the screen map =====================
// Four lessons, one per action, each done by playing: nothing is blocked, dimmed or covered. The lesson is the panel's own instruction
// line (render.js asks lessonText); it follows whatever you do, and a gentle ring marks the thing it names.
var LSN = { on: false, done: {}, map: false, iv: 0 };
window.PPLESSON = { n: 4, get active() { return LSN.on; }, get done() { return Object.keys(LSN.done); }, get text() { return lessonText(); } };
function lvis(e) { if (!e || !e.isConnected) return false; for (var x = e; x; x = x.parentElement) { if (x.hidden || getComputedStyle(x).display === 'none') return false; } var r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0; }
function lq(sel) { return $$(sel).filter(lvis)[0] || null; }
// the screen map: what each part of the real screen is (one sentence each)
var HUD = [
  ['#mapbtn', 'Map (?)', 'Opens this map again whenever you forget what something is.'],
  ['#bulbbtn', 'Hints', 'Turns on a hint that shows the move the computer would make, and why.'],
  ['#goalsbtn', 'Goals', 'The four round goals, everyone’s count, and your secret bonus card.'],
  ['[data-gx="logd"]', 'Log', 'Everything that happened, turn by turn.'],
  ['#rulesbtn', 'Rules', 'All the rules on one page.'],
  ['#menubtn', 'Menu', 'Goals, the screen map, restart, sound, all cards and the tutorial.'],
  ['#opps', 'Scores', 'Everyone’s points right now; tap a rival to see their birds.'],
  ['#feeder', 'Birdfeeder', 'Five food dice: the forest action takes food from here.'],
  ['#tray', 'Bird tray', 'Three face-up birds the wetland action can draw.'],
  ['#deckb', 'Deck', 'Hidden birds: the wetland action can draw from here too.'],
  ['.row[data-h="0"]', 'Forest', 'Your forest birds; using this row gains food.'],
  ['.row[data-h="1"]', 'Grassland', 'Your grassland birds; using this row lays eggs.'],
  ['.row[data-h="2"]', 'Wetland', 'Your wetland birds; using this row draws bird cards.'],
  ['.ract[data-h="0"]', 'Row action', 'Tap a row’s start to use it; the number grows as the row fills.'],
  ['.slot.next', 'Next space', 'Where your next bird in that row goes; the top tag is its egg cost.'],
  ['#trk', 'Round & actions', 'Which round it is, how many actions you have left, and the round goal.'],
  ['#foodrow', 'Your food', 'Food tokens you have to pay for birds.'],
  ['#acts', 'Actions', 'Your four choices each turn: play a bird, or use one of the three rows.'],
  ['#hand', 'Your hand', 'Bird cards you can play; tap one to see it large.']
];
// lessons in play order: k = the action (button and LSN.done key), b = what to tap, s = why
var LESSONS = [
  { k: 'play', b: 'Tap Play a bird.', s: 'Birds are points.' },
  { k: 'food', b: 'Tap Get food.', s: 'Food pays for birds.' },
  { k: 'eggs', b: 'Tap Lay eggs.', s: 'Each egg is 1 point.' },
  { k: 'cards', b: 'Tap Draw birds.', s: 'New birds to play later.' }
];
var LESSONQ = {   // the open question -> what to tap, why, what to ring (nothing: the choices already glow)
  die: { b: 'Tap a food die.', s: 'More forest birds, more food.', t: '#feeder' },
  egg: { b: 'Tap a lit bird.', s: 'It holds eggs until its nest is full.' },
  draw: { b: 'Tap a bird, or the deck.', s: 'It goes to your hand.', t: '#tray' },
  pwTuck: { b: 'Tap a hand card to tuck it.', s: 'A tucked card is 1 point.' }
};
function lessonText() {   // {b, s, t} for this exact moment, or null: the normal instruction line shows
  if (!LSN.on || !G || UI.mode !== 'tutfree' || G.phase !== 'play' || !myTurn() || UI.gsDie != null) return null;
  if (UI.pend) return { b: 'Tap Play.', s: 'You pay the food on its card.', t: '#acts [data-a="playgo"]' };
  if (G.q) return LESSONQ[G.q.h] || null;
  if (UI.sel != null) return { b: 'Tap a lit space.', s: 'The bird lives there. An egg on it is the price.' };
  if (UI.pickBird) { var bp = bestPlay(G, UI.view); return { b: 'Tap the lit bird.', s: LSN.done.play || !bp ? 'Its points are yours when you play it.' : 'Most points wins. This bird gives ' + bp.pts + '.', t: '#hand [data-legal]' }; }
  var inf = actInfo(G, UI.view), l = LESSONS.filter(function (x) { return !LSN.done[x.k] && inf[x.k].ok; })[0];
  return l ? { b: l.b, s: l.s, t: '.a4[data-k="' + l.k + '"]' } : null;
}
function lessonHTML(x) {
  var n = Math.max(1, Math.min(4, Object.keys(LSN.done).length + (G.q ? 0 : 1)));   // an open question still belongs to the action you just took
  return '<span class="lsnp"><small>Lesson ' + n + ' of 4</small><b>' + esc(x.b) + '</b> <span>' + esc(x.s) + '</span></span>' + (G.q || UI.sel != null ? '' : '<button type="button" class="btn lsnskip" data-lsnskip="1">Skip lesson</button>');
}
function lessonsStart() { LSN.on = true; LSN.done = {}; lessonMap(false); clearInterval(LSN.iv); LSN.iv = setInterval(lessonTick, 250); }
function lessonFx(e, mine) {   // flow.js tells every effect: an action you took is a lesson done
  if (LSN.on && mine && (e.k === 'play' || e.k === 'action')) LSN.done[e.k === 'play' ? 'play' : ['food', 'eggs', 'cards'][e.h]] = 1;
}
function lessonTick() {
  if (UI.mode !== 'tutfree' || !G || G.phase === 'over') LSN.on = false;
  var x = lessonText(), t = x && x.t && lq(x.t); lessonRing(t && bestHit(t) ? t : null);
  if (!LSN.on) clearInterval(LSN.iv);
}
function lessonRing(t) {   // a gentle pulsing ring around the target; it never takes taps
  var r = $('#lsnring');
  if (!t) { if (r) r.hidden = true; return; }
  if (!r) { r = document.createElement('div'); r.id = 'lsnring'; r.className = 'lsnring'; r.setAttribute('aria-hidden', 'true'); document.body.appendChild(r); }
  var b = t.getBoundingClientRect(); r.hidden = false;
  r.style.left = (b.left - 4) + 'px'; r.style.top = (b.top - 4) + 'px'; r.style.width = (b.width + 8) + 'px'; r.style.height = (b.height + 8) + 'px';
}
// ---------- the screen map: labels in two side columns, sorted by height and pushed apart so none overlap; a leader line to each part
function lessonMap(on) {
  LSN.map = on; var m = $('#hudmap');
  if (!on) { if (m) m.hidden = true; return; }
  if (!m) {
    m = document.createElement('div'); m.id = 'hudmap'; m.className = 'hudmap'; m.setAttribute('data-help', 'map');
    m.innerHTML = '<svg class="hm-svg" aria-hidden="true"></svg><div class="hm-labs"></div>'; document.body.appendChild(m);
    m.addEventListener('click', function (e) { var b = e.target.closest('.hm-l'); if (!b) return; $$('.hm-l', m).forEach(function (x) { x.classList.toggle('on', x === b); }); $('#lsn .lsn-s').textContent = b.dataset.say; });
  }
  m.hidden = false; m.dataset.sig = ''; lessonMapLayout();
}
function lessonMapLayout() {
  var m = $('#hudmap'); if (!m || m.hidden) return;
  var W = innerWidth, H = innerHeight, pc = W >= 1000, lw = pc ? 150 : 112, lh = pc ? 32 : 28, gap = 4;
  var items = HUD.map(function (x) { var e = lq(x[0]); if (!e) return null; var r = e.getBoundingClientRect(); return { sel: x[0], name: x[1], say: x[2], ax: Math.max(r.left + 6, Math.min(r.right - 6, r.left + r.width / 2)), ay: r.top + r.height / 2, r: r }; }).filter(Boolean);
  var sig = W + 'x' + H + items.map(function (i) { return Math.round(i.ax) + ',' + Math.round(i.ay); }).join(';'); if (m.dataset.sig === sig) return; m.dataset.sig = sig;
  var bar = document.querySelector('.gx-bar'), top = (bar ? bar.getBoundingClientRect().bottom : 0) + 6, w = $('#lsn'), bot = H - 6;
  if (w && !w.hidden) { var wr = w.getBoundingClientRect(); if (wr.top > H / 2) bot = wr.top - 6; }
  if (pc) { lessonMapNear(m, items, top, w && !w.hidden ? w.getBoundingClientRect() : null); return; }
  items.sort(function (a, b) { return a.ay - b.ay; });
  var cols = { L: [], R: [] };
  items.forEach(function (i) { var f = i.ax / W; cols[f < 0.4 ? 'L' : f > 0.6 ? 'R' : (cols.L.length <= cols.R.length ? 'L' : 'R')].push(i); });
  ['L', 'R'].forEach(function (s) {   // balance: a column that cannot fit gives its middle items to the other side
    var o = s === 'L' ? 'R' : 'L', cap = Math.floor((bot - top) / (lh + gap));
    while (cols[s].length > cap && cols[o].length < cap) { var mv = cols[s].sort(function (a, b) { return Math.abs(a.ax - W / 2) - Math.abs(b.ax - W / 2); }).shift(); cols[o].push(mv); }
  });
  var svg = '', labs = '';
  ['L', 'R'].forEach(function (s) {
    var c = cols[s].sort(function (a, b) { return a.ay - b.ay; }), y = top;
    c.forEach(function (i) { i.y = Math.max(y, Math.min(bot - lh, i.ay - lh / 2)); y = i.y + lh + gap; });
    for (var k = c.length - 1, lim = bot; k >= 0; k--) { c[k].y = Math.min(c[k].y, lim - lh); lim = c[k].y - gap; }   // push back up from the bottom
    c.forEach(function (i) {
      var x = s === 'L' ? 6 : W - 6 - lw, lx = s === 'L' ? x + lw : x, ly = i.y + lh / 2;
      svg += '<line x1="' + lx + '" y1="' + ly + '" x2="' + i.ax + '" y2="' + i.ay + '"/><circle cx="' + i.ax + '" cy="' + i.ay + '" r="4"/>';
      labs += '<button type="button" class="hm-l" data-sel="' + esc(i.sel) + '" data-say="' + esc(i.say) + '" style="left:' + x + 'px;top:' + i.y + 'px;width:' + lw + 'px;height:' + lh + 'px">' + esc(i.name) + '</button>';
    });
  });
  $('.hm-svg', m).innerHTML = svg; $('.hm-labs', m).innerHTML = labs;
}
// PC: each label sits beside its own part, on the spot that covers the least of the other parts and labels
function lessonMapNear(m, items, top, card) {
  var W = innerWidth, H = innerHeight, lh = 30, placed = [], svg = '', labs = '';
  var clamp = function (v, lo, hi) { return Math.max(lo, Math.min(hi, v)); };
  var area = function (a, b) { return Math.max(0, Math.min(a.right, b.right) - Math.max(a.left, b.left)) * Math.max(0, Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top)); };
  var holds = function (a, b) { return a.left <= b.left + 1 && a.top <= b.top + 1 && a.right >= b.right - 1 && a.bottom >= b.bottom - 1; };
  var busy = $$('.die,.bc,.a4,.deck,.ract,.gx-ibtn,.yl,.ec').filter(lvis).map(function (e) { return e.getBoundingClientRect(); });
  var tw = document.createTreeWalker($('.gx-app'), NodeFilter.SHOW_TEXT), rg = document.createRange();
  for (var n; (n = tw.nextNode());) if (n.nodeValue.trim() && lvis(n.parentElement)) { rg.selectNodeContents(n); busy.push.apply(busy, [].slice.call(rg.getClientRects())); }
  items.sort(function (a, b) { return a.r.width * a.r.height - b.r.width * b.r.height; }).forEach(function (i) {
    var e = lq(i.sel), r = i.r; if (e && e.closest('.gx-bar') && e.textContent.indexOf(i.name) >= 0) return;   // the button already reads its own name
    var lw = i.name.length * 8 + 24, cx = r.left + r.width / 2, cy = r.top + r.height / 2, best = null;
    // every spot within 250px of the part: text, cards and buttons cost most, then distance
    for (var y = 56; y <= H - lh - 4; y += 6) for (var x = 4; x <= W - lw - 4; x += 8) {
      var d = Math.hypot(Math.max(r.left - x - lw, 0, x - r.right), Math.max(r.top - y - lh, 0, y - r.bottom)); if (d > 250) continue;
      var b = { left: x, top: y, right: x + lw, bottom: y + lh }, cost = d * 8 + Math.hypot(x + lw / 2 - cx, y + lh / 2 - cy);
      busy.forEach(function (o) { cost += area(b, o) * 4; });
      items.forEach(function (o) { if (o === i || !holds(o.r, r)) cost += area(b, o.r) * (o === i ? 0.3 : 1); });
      placed.forEach(function (o) { cost += area(b, o) * 20; }); if (card) cost += area(b, card) * 20;
      if (!best || cost < best.cost) { b.cost = cost; best = b; }
    }
    placed.push(best);
    var ax = clamp(best.left + lw / 2, r.left + 6, r.right - 6), ay = clamp(best.top + lh / 2, r.top + 6, r.bottom - 6);
    var lx = clamp(ax, best.left, best.right), ly = clamp(ay, best.top, best.bottom);
    if (Math.hypot(ax - lx, ay - ly) > 3) svg += '<line x1="' + lx + '" y1="' + ly + '" x2="' + ax + '" y2="' + ay + '"/><circle cx="' + ax + '" cy="' + ay + '" r="4"/>';
    labs += '<button type="button" class="hm-l" data-sel="' + esc(i.sel) + '" data-say="' + esc(i.say) + '" style="left:' + best.left + 'px;top:' + best.top + 'px;width:' + lw + 'px;height:' + lh + 'px">' + esc(i.name) + '</button>';
  });
  $('.hm-svg', m).innerHTML = svg; $('.hm-labs', m).innerHTML = labs;
}
// the map's caption: a small window at the bottom with the tapped label's sentence
function mapWin() {
  var w = $('#lsn');
  if (!w) {
    w = document.createElement('div'); w.id = 'lsn'; w.className = 'lsn'; w.setAttribute('role', 'dialog'); w.setAttribute('aria-label', 'Screen map'); w.setAttribute('data-help', 'map');
    w.innerHTML = '<div class="lsn-body"><b class="lsn-t">What is on the screen</b><p class="lsn-s" aria-live="polite"></p><div class="lsn-f"><button type="button" class="btn primary" data-l="x">Close map</button></div></div>';
    document.body.appendChild(w); $('[data-l="x"]', w).addEventListener('click', mapClose);
  }
  $('.lsn-s', w).textContent = 'Tap any label to hear what it does.'; w.hidden = false; mapDock(w);
}
function mapClose() { var w = $('#lsn'); if (w) w.hidden = true; lessonMap(false); }
function mapDock(w) { w.style.width = Math.min(innerWidth - 16, 380) + 'px'; w.style.left = (innerWidth >= 1000 ? 12 : 8) + 'px'; w.style.bottom = '8px'; }
document.addEventListener('click', function (e) {
  if (!e.target.closest) return;
  if (e.target.closest('[data-lsnskip]')) { LSN.on = false; lessonRing(null); quickStart(); return; }
  if (!e.target.closest('#mapbtn')) return;
  if (LSN.map) mapClose(); else { mapWin(); lessonMap(true); }
});
addEventListener('resize', function () { if (!LSN.map) return; mapDock($('#lsn')); var m = $('#hudmap'); if (m) m.dataset.sig = ''; lessonMapLayout(); });
