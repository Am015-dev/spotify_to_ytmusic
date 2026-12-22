/* Mara's workbench: the small parts market of the journey (JOURNEY.md, "What grows").
   Prize money buys published garage cards at 3 each from Mara's shelf. Each driver has exactly 3 parts in the car; the player picks them from what they own.
   State: lsSet('rr_bench') = {coins, own:[card ids], fit:[3 ids, longest fitted first], shelf:[card ids]}. Every change goes through benchSave. */
var BENCH_KEY = 'rr_bench', BENCH_PRICE = 3, BENCH_SHELF = 4, BENCH_START = ['g8', 'g13', 'g4'];

/* the set the shelf is drawn from: regular garage cards until journey stop c9 is won, then all of them */
function benchSet() {
  var p = null;
  try { p = GXC.progress(); } catch (e) { p = null; }
  return p && p.ch && p.ch.c9 && p.ch.c9.beaten ? 'all' : 'regular';
}

/* n different garage cards from the set, none of them in excl (the set has two copies of each id, so ids are made unique first) */
function benchDraw(set, excl, n) {
  var pool = [], out = [];
  garageCards(set).forEach(function (id) { if (excl.indexOf(id) < 0 && pool.indexOf(id) < 0) pool.push(id); });
  while (out.length < n && pool.length) out.push(pool.splice(Math.floor(Math.random() * pool.length), 1)[0]);
  return out;
}

/* anything broken is put right: missing fields, unknown or doubled ids, fit that is not 3 different owned cards */
function benchFix(b) {
  var valid = garageCards('all'), out = {};
  var has = function (list, id) { return list.indexOf(id) >= 0; };
  var uniq = function (arr, ok) { var r = []; (Array.isArray(arr) ? arr : []).forEach(function (id) { if (ok(id) && !has(r, id)) r.push(id); }); return r; };
  var isCard = function (id) { return typeof id === 'string' && has(valid, id); };
  if (!b || typeof b !== 'object') b = { coins: 0, own: BENCH_START.slice(), fit: BENCH_START.slice() };   /* a new player */
  out.coins = typeof b.coins === 'number' && isFinite(b.coins) && b.coins >= 0 ? Math.floor(b.coins) : 0;
  out.own = uniq(b.own, isCard);
  /* a save that lost its start cards gets them back: cards are never taken away, so fewer than 3 owned is damage */
  BENCH_START.forEach(function (id) { if (out.own.length < 3 && !has(out.own, id)) out.own.push(id); });
  out.fit = uniq(b && b.fit, function (id) { return has(out.own, id); }).slice(0, 3);
  out.own.forEach(function (id) { if (out.fit.length < 3 && !has(out.fit, id)) out.fit.push(id); });
  out.shelf = uniq(b.shelf, function (id) { return isCard(id) && !has(out.own, id); }).slice(0, BENCH_SHELF);
  if (out.shelf.length < BENCH_SHELF) out.shelf = out.shelf.concat(benchDraw(benchSet(), out.own.concat(out.shelf), BENCH_SHELF - out.shelf.length));
  return out;
}

function benchSave(b) { lsSet(BENCH_KEY, JSON.stringify(b)); }

function benchLoad() {
  var raw = lsGet(BENCH_KEY), b = null, fixed;
  try { b = JSON.parse(raw || 'null'); } catch (e) { b = null; }
  fixed = benchFix(b);
  if (JSON.stringify(fixed) !== raw) benchSave(fixed);
  return fixed;
}

/* prize money: 4, 3, 2 for places 1 to 3; 1 for any later place and for a lost race (no place). Then a new shelf of 4. Returns the coins won. */
function benchPay(place) {
  var p = Number(place), won = p === 1 ? 4 : p === 2 ? 3 : p === 3 ? 2 : 1, b = benchLoad();
  b.coins += won;
  b.shelf = benchDraw(benchSet(), b.own, BENCH_SHELF);
  benchSave(b);
  return won;
}

/* 3 coins for a card on the shelf; it moves to the owned cards. Returns false when too poor or not on the shelf. */
function benchBuy(id) {
  var b = benchLoad(), i = b.shelf.indexOf(id);
  if (i < 0 || b.coins < BENCH_PRICE) return false;
  b.coins -= BENCH_PRICE;
  b.shelf.splice(i, 1);
  b.own.push(id);
  benchSave(b);
  return true;
}

/* a tap on an owned card that is not fitted: it replaces the part that has been fitted longest. Fitted cards and cards not owned: false. */
function benchFit(id) {
  var b = benchLoad();
  if (b.own.indexOf(id) < 0 || b.fit.indexOf(id) >= 0) return false;
  b.fit.shift();
  b.fit.push(id);
  benchSave(b);
  return true;
}

function benchHtml(b) {
  var h = '<h3>Mara\'s workbench</h3><p class="gxj-line">Three parts go into the car. Your rivals have three as well.</p><h4>Your parts</h4><div class="lot">';
  h += b.own.map(function (id) {
    var on = b.fit.indexOf(id) >= 0;
    return rowCard(id, 'data-bench-own="' + id + '" aria-pressed="' + on + '"' + (on ? ' data-on="1"' : ''));
  }).join('') + '</div><h4>On the shelf <span class="bench-coins">You have ' + b.coins + (b.coins === 1 ? ' coin' : ' coins') + '</span></h4>';
  if (!b.shelf.length) h += '<p>Nothing more on the shelf.</p>';
  h += '<div class="lot">' + b.shelf.map(function (id) {
    return '<div class="bench-row">' + rowCard(id, 'data-bench-buy="' + id + '"' + (b.coins < BENCH_PRICE ? ' disabled' : '')) + '<span class="bench-price">' + BENCH_PRICE + ' coins</span></div>';
  }).join('') + '</div>';
  return h;
}

/* the workbench sheet. label: text of the main button (default Done). With a label (before a race) there is no x: the race waits for the button. */
function benchSheet(done, label) {
  var go = document.createElement('button'), body = null;
  var paint = function () {
    var card = document.querySelector('.gxj-scrim .gxj-card'), y = card ? card.scrollTop : 0, yb = body ? body.scrollTop : 0;
    body.innerHTML = benchHtml(benchLoad());
    if (card) card.scrollTop = y;
    body.scrollTop = yb;
  };
  go.type = 'button';
  go.className = 'gxj-go';
  go.textContent = label || 'Done';
  go.onclick = function () { benchSave(benchLoad()); GXJ.shut(); if (done) done(); };
  GXJ.sheet("Mara's workbench", benchHtml(benchLoad()), [go], label ? null : function () { benchSave(benchLoad()); GXJ.shut(); if (done) done(); });
  body = document.querySelector('.gxj-scrim .gxj-cb');
  body.scrollTop = 0;
  body.onclick = function (e) {
    var t = e.target.closest ? e.target.closest('[data-bench-own],[data-bench-buy]') : null;
    if (!t) return;
    if (t.hasAttribute('data-bench-buy')) benchBuy(t.getAttribute('data-bench-buy'));
    else benchFit(t.getAttribute('data-bench-own'));
    paint();
  };
}
