// party.js: WHO GOES DOWN. Play starts here: pick 2 to 4 heroes (standees on the tavern table), pack each hero's cards and gear, go down.
// showHero is the same mat between adventures. Rules live in camp.js; this file only draws and calls it.
var HEART = '<svg class="hrt" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21S3 15 3 8.6A5 5 0 0 1 12 6a5 5 0 0 1 9 2.6C21 15 12 21 12 21z"/></svg>';
function hearts(n, max) { var s = ''; for (var i = 0; i < (max || n); i++) s += i < n ? HEART : HEART.replace('hrt', 'hrt off'); return '<span class="hrts" role="img" aria-label="' + n + (max ? ' of ' + max : '') + ' hit points">' + s + '</span>'; }
var WHY = {   // STORY.md, the heroes
  warden: 'Had the watch on the night the flames died. Was asleep. Has told nobody.',
  ringer: 'Carries a cracked handbell. Since Tuesday it rings by itself.',
  ratter: 'Paid by the tail. For a week every rat has been leaving town.',
  lamp: 'Keeps the oil ledger. The wax was signed for, and nobody delivered it.',
  digger: 'Our own hero, not from the box. Buried half the town and remembers where.',
  veil: 'Our own hero, not from the box. Came up the back stair and stayed.'
};
function standee(cls, on) { var H = D.HERO[cls]; return '<span class="stnd' + (on ? ' on' : '') + '" style="--hc:' + H.col + '"><span class="arch"><img alt="" src="' + heroPortrait(cls) + '"></span><span class="foot"><b>' + esc(H.n) + '</b></span></span>'; }
function handFull(h) { return h.hand.length === D.HERO[h.cls].hand; }

function showParty() {
  var s = $('start'), pick = [], last = null; s.innerHTML = ''; s.scrollTop = 0; s.classList.add('pty');
  s.appendChild(el('h2', 'ptyh', 'Who goes down?')); s.appendChild(el('p', 'ptys', 'Take 2 to 4. Playing alone? You lead two or more.'));
  var row = el('div', 'stands'), info = el('div', 'sheet'), menu = el('div', 'menu ptym');
  var house = false, cast = function () { return D.HERO_ORDER.concat(house ? D.HERO_UNLOCK : []); };
  function stand(h) {
    var b = el('button', 'hpick', standee(h)); b.type = 'button'; b.dataset.h = h; b.setAttribute('aria-pressed', 'false');
    b.addEventListener('click', function () { var i = pick.indexOf(h); if (i >= 0) pick.splice(i, 1); else if (pick.length > 3) { toast('Four at most. Leave one behind first.'); return; } else pick.push(h); last = h; sfx('tick'); draw(); });
    row.appendChild(b);
  }
  D.HERO_ORDER.forEach(stand);
  // our own two heroes stay outside until somebody asks for them
  var hb = btn('House heroes: two of our own', 'housebtn', function () { house = !house; hb.setAttribute('aria-pressed', house ? 'true' : 'false'); row.classList.toggle('six', house); if (house) D.HERO_UNLOCK.forEach(stand); else { D.HERO_UNLOCK.forEach(function (h) { var i = pick.indexOf(h); if (i >= 0) pick.splice(i, 1); if (last === h) last = null; }); while (row.children.length > D.HERO_ORDER.length) row.lastChild.remove(); } draw(); }, 'housebtn'); hb.setAttribute('aria-pressed', 'false');
  var go = btn('', 'go', function () {
    CAMP = C.newRoad(cast().filter(function (h) { return pick.indexOf(h) >= 0; }), 0); if (house) CAMP.house = 1; C.save(CAMP); G = null; UI.room = 0; UI.tut = false;
    try { localStorage.removeItem(GKEY); } catch (e) { } showBrief(301);
  }, 'startcamp');
  function draw() {
    [].forEach.call(row.children, function (b) { var on = pick.indexOf(b.dataset.h) >= 0; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on ? 'true' : 'false'); });
    go.disabled = pick.length < 2; go.textContent = pick.length < 2 ? (pick.length ? 'One more hero, at least' : 'Pick 2 to 4 heroes') : 'Go down with ' + pick.length;
    var H = D.HERO[last]; info.classList.toggle('none', !H);
    info.innerHTML = H ? '<h3>' + esc(H.n) + '</h3><p class="why">' + esc(WHY[last]) + '</p><p>' + esc(H.role) + '.</p><p class="own">' + hearts(H.hp[0]) + '<span class="cds"><i></i>' + H.hand + ' cards</span></p>' : '<p>Tap a hero to hear why they came.</p>';
  }
  s.appendChild(row); s.appendChild(info); var two = el('div', 'ptytwo'); two.appendChild(hb); two.appendChild(btn('Back', '', function () { showTitle(); }, 'ptyback')); menu.appendChild(go); menu.appendChild(two); s.appendChild(menu);
  draw(); showOnly('start');
}

// ---------- one hero's mat: worn gear, cards, the shop shelf, perks. first = packing for a new campaign ----------
function showHero(i, first) {
  var h = CAMP.party[i], H = D.HERO[h.cls], s = $('camp'), L = C.lvl(h), next = D.XP_LEVEL[L] || null, keep = UI.matOf === i ? s.scrollTop : 0;
  UI.matOf = i; s.innerHTML = ''; s.classList.remove('jmap', 'jfire', 'wbrief', 'wchoice'); s.classList.add('mat');
  var again = function () { C.save(CAMP); showHero(i, first); };
  var head = el('div', 'camphead'); head.appendChild(el('h2', '', first ? 'Pack for the way down' : esc(H.n) + ', level ' + L));
  var tabs = el('div', 'ptabs');
  CAMP.party.forEach(function (x, j) {
    var b = el('button', 'ptab' + (j === i ? ' on' : ''), '<img alt="" src="' + heroPortrait(x.cls) + '">' + (!handFull(x) || C.cardPending(x) || C.perksLeft(x) > 0 ? '<i class="dot"></i>' : '')); b.type = 'button'; b.style.setProperty('--hc', D.HERO[x.cls].col);
    b.setAttribute('aria-label', D.HERO[x.cls].n); b.addEventListener('click', function () { showHero(j, first); }); tabs.appendChild(b);
  });
  head.appendChild(tabs); if (!first) head.appendChild(btn('Map', '', function () { showCamp(); })); s.appendChild(head);

  // the mat: the hero, what they wear, the backpack
  var mat = el('div', 'hmat'); mat.style.setProperty('--hc', H.col);
  mat.appendChild(el('div', 'mfig', standee(h.cls, 1)));
  var sold = function (id) {   // first tap tells, second tap sells
    var it = D.ITEM_BY[id]; if (UI.matSel !== 'own' + id) { UI.matSel = 'own' + id; say(it.n + ': ' + it.text + '. Tap again to sell for ' + (CAMP.road ? Math.ceil : Math.floor)(it.cost / 2) + '.'); if (window.ROADUI) ROADUI.give(i, id, line, again); return; }
    UI.matSel = null; C.sell(CAMP, h, id); again();
  };
  var worn = function (slot, n, nm) {
    var ids = h.items.filter(function (id) { var t = D.ITEM_BY[id].slot; return t === slot || (slot === 'hand' && t === 'two'); }), w = el('div', 'worn w-' + slot);
    for (var k = 0; k < Math.max(n, ids.length); k++) (function (id) {
      if (!id && k && slot === 'hand' && ids[0] && D.ITEM_BY[ids[0]].slot === 'two') return;
      var b = el(id ? 'button' : 'span', 'gear' + (id ? '' : ' empty'), id ? artImg('item', id) : '<small>' + nm + '</small>');
      if (id) { b.type = 'button'; b.setAttribute('aria-label', D.ITEM_BY[id].n + ': ' + D.ITEM_BY[id].text); b.addEventListener('click', function () { sold(id); }); } w.appendChild(b);
    })(ids[k]);
    return w;
  };
  [['head', 1, 'head'], ['body', 1, 'body'], ['legs', 1, 'feet'], ['hand', 2, 'hand'], ['small', C.slotMax(h, 'small'), 'pocket']].forEach(function (x) { mat.appendChild(worn(x[0], x[1], x[2])); });
  var coins = ''; for (var c = 0; c < Math.min(12, Math.ceil(h.gold / 10)); c++) coins += '<i></i>';
  mat.appendChild(el('div', 'mlife', hearts(H.hp[L - 1]) + '<span class="purse" role="img" aria-label="' + h.gold + ' gold">' + coins + '<b>' + h.gold + ' gold</b></span>' + (first ? '' : '<span class="mxp">XP ' + h.xp + (next ? ' of ' + next : '') + ' · goal checks ' + h.checks + '</span>')));
  var line = el('p', 'msay', esc(first ? H.role + '.' : H.blurb)); line.setAttribute('role', 'status'); mat.appendChild(line);
  function say(t) { line.textContent = t; line.classList.add('hot'); }
  var left = el('div', 'mleft'); left.appendChild(mat); s.appendChild(left);

  // the cards
  var right = el('div', 'mright');
  if (C.cardPending(h)) {
    var lu = el('div', 'mcards lvlup'); lu.appendChild(el('h3', '', 'A new level: take one new card')); var lg = el('div', 'spread');
    C.levelChoices(h).forEach(function (id) { var e = cardEl(id); e.addEventListener('click', function () { var out = C.pickCard(h, id); toast(D.CARD[id].n + ' in, ' + (out ? D.CARD[out].n + ' out' : '')); again(); }); lg.appendChild(e); });
    lu.appendChild(lg); right.appendChild(lu);
  }
  var pool = C.pool(h, CAMP), n = h.hand.length, full = handFull(h), cp = el('div', 'mcards');
  cp.appendChild(el('h3', '', 'Cards: pick ' + H.hand + ' of ' + pool.length)); cp.appendChild(el('p', 'mcnt' + (full ? ' ok' : ''), full ? n + ' packed. Tap one to leave it behind.' : 'Pick ' + (H.hand - n) + ' more.'));
  var hg = el('div', 'spread');
  pool.forEach(function (id) {
    var on = h.hand.indexOf(id) >= 0, e = cardEl(id, { sel: on, dim: !on }); e.setAttribute('aria-pressed', on ? 'true' : 'false');
    e.addEventListener('click', function () { if (!on && full) { toast('Your hand is full. Leave one behind first.'); return; } C.toggleHand(h, id); again(); }); hg.appendChild(e);
  });
  cp.appendChild(hg); right.appendChild(cp);

  // the shop: things on a shelf with a price tag; first tap tells, second tap buys
  var sp = el('div', 'mshop'); sp.appendChild(el('h3', '', 'The chandler\'s shelf')); var sg = el('div', 'shelf');
  if (!CAMP.shop.length) sg.appendChild(el('p', 'mnote', 'The shop opens after the second adventure.'));
  CAMP.shop.filter(function (id) { return h.items.indexOf(id) < 0 && C.left(CAMP, id) > 0; }).forEach(function (id) {
    var it = D.ITEM_BY[id], why = C.canBuy(CAMP, h, id), b = el('button', 'ware' + (why ? ' no' : ''), artImg('item', id) + '<b>' + WDT.price(CAMP, it.cost) + '</b>'); b.type = 'button'; b.setAttribute('aria-label', it.n + ', ' + it.cost + ' gold: ' + it.text);
    b.addEventListener('click', function () {
      if (UI.matSel !== id) { UI.matSel = id; [].forEach.call(sg.children, function (x) { x.classList.toggle('on', x === b); }); note.textContent = it.n + ': ' + it.text + (it.use === 'lost' ? ', once' : '') + '. ' + (why ? 'Not now: ' + why + '.' : 'Tap again to buy.'); return; }
      if (why) { toast('Not now: ' + why); return; } UI.matSel = null; C.buy(CAMP, h, id); sfx('coin'); again();
    });
    sg.appendChild(b);
  });
  var note = el('p', 'mnote', 'Tap a thing to see what it does.'); note.setAttribute('role', 'status'); sp.appendChild(note); sp.appendChild(sg); left.appendChild(sp);

  // perks: closed unless one waits (none on the first evening)
  if (!first) {
    var pl = C.perksLeft(h), pp = el('details', 'mperks'); pp.open = pl > 0; pp.appendChild(el('summary', '', 'Perks' + (pl ? ': ' + pl + ' to take' : '')));
    H.perks.forEach(function (pk, j) { var r = el('div', 'perk'), has = h.perks.indexOf(j) >= 0; r.appendChild(el('span', '', (has ? '✓ ' : '') + esc(pk.text))); if (!has && pl > 0) r.appendChild(btn('Take', 'go', function () { C.takePerk(h, j); again(); })); pp.appendChild(r); });
    right.appendChild(pp);
  }
  s.appendChild(right);
  if (first) {
    var m = el('div', 'menu mgo'), lastOne = i === CAMP.party.length - 1, nx = btn(!full ? 'Pick ' + (H.hand - n) + ' more cards' : lastOne ? 'Go down' : 'Next: ' + D.HERO[CAMP.party[i + 1].cls].n, 'go', function () {
      var open = CAMP.party.findIndex(function (x) { return !handFull(x); });
      if (!lastOne) showHero(i + 1, true); else if (open >= 0) showHero(open, true); else showBrief(1);
    }, 'packnext');
    nx.disabled = !full; m.appendChild(nx); s.appendChild(m);
  }
  showOnly('camp'); s.scrollTop = keep;
}
// the mat's look goes when another screen takes its place
['showCamp', 'showBrief', 'showChoice'].forEach(function (k) { var f = window[k]; window[k] = function () { $('camp').classList.remove('mat'); UI.matOf = null; return f.apply(this, arguments); }; });
(function () { var t = showTitle; showTitle = function () { $('start').classList.remove('pty'); return t.apply(this, arguments); }; })();
