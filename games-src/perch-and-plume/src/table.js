// ===================== table.js: the state the page holds, small helpers, and the table as it lies (TABLE.md): feeder, birds for sale, rival's mat,
// goal board, score pad, my things, my mat, my hand. Everything is drawn from one picture of the game (snap); while a step plays, UI.V is that picture. =====================
var G = null;
var UI = { mode: 'vs', view: 0, sel: null, gsDie: null, busy: false, camp: null, fast: false, keep: null, timers: [], started: 0,
  V: null, cube: null, dice: [], ord: {}, tab: null, rv: null, last: null, undo: [], cap: null, rvcap: {}, mark: {} };
var $ = function (s, r) { return (r || document).querySelector(s); };
var $$ = function (s, r) { return [].slice.call((r || document).querySelectorAll(s)); };
var B = PP.B, HABN = ['forest', 'grassland', 'wetland'], HABC = ['F', 'G', 'W'], ACTS = ['food', 'eggs', 'cards'];
function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
function isHuman(s) { return !!(G && G.pl[s] && G.pl[s].kind === 'human'); }
function humans() { return G ? G.pl.map(function (p, i) { return p.kind === 'human' ? i : -1; }).filter(function (i) { return i >= 0; }) : []; }
function myTurn() { if (!G || G.phase !== 'play') return false; var s = PP.sideToAct(G); return isHuman(s) && s === UI.view && !UI.busy && !UI.passing; }
function whoIs(s) { return s === UI.view && humans().length <= 1 ? 'You' : G.pl[s].name; }
function rivals() { return G.pl.map(function (p, i) { return i; }).filter(function (i) { return i !== UI.view; }); }
// replace a part only when its HTML really changed: a tap that lands during a re-render keeps its button (never a dead tap)
function setH(el, h) { if (!el || el._h === h) return; el._h = h; el.innerHTML = h; }
function dropEl(x) { if (x && x.parentNode) x.parentNode.removeChild(x); }
function seen(e) { if (!e || !e.isConnected) return false; var r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0 && getComputedStyle(e).visibility !== 'hidden'; }
function isPhone() { return !matchMedia('(min-width:1000px)').matches; }
// short notices that belong to no thing on the table (menus, settings)
var TQ = { q: [], on: false };
function toast(t, ms) { if (TQ.cur === t || TQ.q.some(function (x) { return x.t === t; })) return; TQ.q.push({ t: t, ms: ms || 2600 }); toastNext(); }
function toastNext() {
  if (TQ.on || !TQ.q.length) return;
  var x = TQ.q.shift(), w = $('#toast'), d = document.createElement('div'); TQ.on = true; TQ.cur = x.t; w.innerHTML = '';
  d.className = 't'; d.textContent = x.t; d.style.animationDuration = x.ms + 'ms'; w.appendChild(d);
  setTimeout(function () { dropEl(d); TQ.on = false; TQ.cur = null; toastNext(); }, x.ms);
}
// Pacing: every step is shown for its full time; a tap ends the step on screen (UI.wake), "Skip" plays the rest fast (UI.speed).
function aMs(ms) {
  if (UI.fast) return 0;
  try { if (!GX.reduced() && GX.animMs) ms = GX.animMs(ms); if (UI.rvOn) ms *= { slow: 1.6, fast: .6 }[GX.pref('ai')] || 1; } catch (e) { }   // Menu > computer speed scales the rival's steps
  return Math.round(ms / (UI.speed || 1));
}

// ---------------- the picture of the game: all the table shows, in one plain object
function mineG(g, seat) { return !g.grp || PP.grpOf(g, seat) === g.gi; }   // big table: is this the group whose cards and dice lie in g now?
function pileOf(g) { return mineG(g, UI.view) ? g : g.grp[PP.grpOf(g, UI.view)]; }   // I see the feeder and the birds of my own group, always
function snap(g) {
  var P = pileOf(g);
  return { round: g.round, phase: g.phase, first: g.first, feeder: P.feeder.slice(), tray: P.tray.slice(), deckN: P.deck.length, own: P === g, gar: g.hb ? PP.clone(g.hb.gar) : null, garN: g.hb ? g.hb.deck.length + g.hb.disc.length : 0, map: g.pair ? g.pair.m.slice() : null, kept: g.pair ? g.pair.sp.slice() : null, gres: PP.clone(g.gres),
    pl: g.pl.map(function (p, i) { return { board: PP.clone(p.board), food: Object.assign({}, p.food), hand: p.hand.slice(), bonus: p.bonus.slice(), cubes: p.cubes, spent: (p.spent || [0, 0, 0, 0]).slice(), nec: (p.auto ? p.auto.nec : p.nec || null), hm: p.hm ? p.hm.slice() : null, trk: p.trk ? PP.clone(p.trk) : null,
      auto: p.auto ? PP.clone(p.auto) : null, score: PP.scoreOf(g, i), gc: g.goals.map(function (id) { return PP.goalCount(g, i, id); }) }; }) };
}
function S() { return UI.V || snap(G); }
function foodsNow() { return PP.hasNec(G) ? PP.PURSE : PP.FOODS; }   // boxes x2 and x6 add nectar
function foodName(d) { return PP.dieFoods(d).join(' or '); }
function roundCubes(s) { return G.cubes[Math.min(s.round, G.cubes.length - 1)] || 0; }
function heapOf(s, i) { var p = s.pl[i]; return s.phase === 'over' ? 0 : p.auto ? p.cubes : Math.max(0, roundCubes(s) - p.spent.reduce(function (a, n) { return a + n; }, 0)); }
// the dice keep their five places: a taken die leaves its hole, nothing slides (dieAt = the engine's number of the die in a place)
function syncDice(f, taken) {
  var d = UI.dice, have = d.filter(Boolean);
  if (taken != null && have.length === f.length + 1) { var k = -1; for (var i = 0; i < 5; i++) if (d[i] && ++k === taken) { d[i] = null; break; } }
  if (d.filter(Boolean).join() !== f.join()) {   // taken by a power: find which went; anything else = a new throw
    var left = f.slice(), n = d.map(function (x) { if (x && x === left[0]) { left.shift(); return x; } return null; });
    if (left.length || d.length !== 5 || !have.length || f.length >= have.length) { n = f.slice(); while (n.length < 5) n.push(null); }
    UI.dice = n;
  }
}
function dieAt(place) { var k = -1; for (var i = 0; i <= place; i++) if (UI.dice[i]) k++; return k; }
// my hand keeps the order I gave it; a new card is laid at the right end
function handOrder(seat, ids) {
  var o = (UI.ord[seat] || []).filter(function (id) { return ids.indexOf(id) >= 0; });
  ids.forEach(function (id) { if (o.indexOf(id) < 0) o.push(id); }); return UI.ord[seat] = o;
}

// ---------------- pieces
var CUBEC = [['#e9604c', '#ff9a80'], ['#3f8fe8', '#8cc2fb'], ['#8e5bd0', '#c3a1ee'], ['#3aa564', '#8dd6a6'], ['#e58a1f', '#ffc471'], ['#2fa5a5', '#8fdcd8'], ['#d4579a', '#f5a5cc']];
function cube(seat, cls) { var c = CUBEC[seat % CUBEC.length]; return '<i class="qube ' + (cls || '') + '">' + cSVG(CK.p('M16 3 L28 9.500 V22.500 L16 29 L4 22.500 V9.500Z', c[0]) + CK.p('M16 3 L28 9.500 L16 16 L4 9.500Z', c[1]) + CK.l('M16 16 V29', 2.6), '0 0 32 32') + '</i>'; }
function cubes(seat, n) { var h = ''; for (var i = 0; i < n; i++) h += cube(seat); return h; }
function portraitHTML(face) { return '<span class="art pbird">' + PP_PLACE.face(face) + '</span>'; }   // every player is a bird of the game: the same one walks the journey map
function backs(n) { return '<i class="cardback"></i><b>' + n + '</b>'; }
var EMPTYEGG = '<svg viewBox="0 0 20 24" aria-hidden="true"><path d="M10 1.8c4 0 7.3 6 7.3 12.2S14 22.2 10 22.2 2.7 20 2.7 14 6 1.8 10 1.8z" fill="none" stroke="currentColor" stroke-width="1.6" stroke-dasharray="3 2.4"/></svg>';
function nestRow(b, n) { var h = ''; for (var i = 0; i < b.e; i++) h += '<i class="' + (i < n ? 'e1' : 'e0') + '">' + (i < n ? eggSVG(eggCol(b.id)) : EMPTYEGG) + '</i>'; return h; }   // the nest itself: eggs in it, and the places still free

// ---------------- bird cards on the table: the same card in the hand, for sale, and (smaller, with its eggs) on a mat
function birdHTML(id, attrs, cls, more, lack) {
  var b = B[id];
  return '<div class="bird ' + (cls || '') + '" data-col="' + (PP.power(id).col || '') + '" role="button" tabindex="0" ' + attrs + ' aria-label="' + cardAria(id) + '"><div class="bk-pic">' + artHTML('bird-' + id) + badges(b) + '</div><div class="bk-body" style="' + tintOf(b) + '"><span class="bk-nm' + (/\S{10}/.test(b.n) ? ' long' : '') + '">' + esc(b.n) +
    '</span><div class="bk-f">' + factsHTML(b, lack) + '</div>' + powerHTML(id) + (more || '') + '</div></div>';
}
function lodger(st, attrs, cls, more) {   // a bird living on a mat
  var b = B[st.id], k = PP.power(st.id).col || 'none', nm = b.n.split(' ');
  return '<div class="pc ' + (cls || '') + (st.w ? ' wide' : '') + '" role="button" tabindex="0" ' + attrs + ' aria-label="' + cardAria(st.id, st) + '"><div class="ppic">' + artHTML('bird-' + st.id) + '<b class="pp">' + b.p + '</b>' + (k === 'none' ? '' : '<i class="pk">' + kindIcon(k) + '</i>') +
    (st.cache || st.tuck ? '<span class="pm">' + (st.cache ? '<i>' + foodIcon('any') + '<b>' + st.cache + '</b></i>' : '') + (st.tuck ? '<i>' + backs(st.tuck) + '</i>' : '') + '</span>' : '') + (more || '') + '</div>' +
    '<div class="pf"><b class="pn' + (nm[nm.length - 1].length > 9 ? ' long' : '') + '"><span>' + esc(nm.slice(0, -1).join(' ')) + ' </span>' + esc(nm[nm.length - 1]) + '</b><span class="pe">' + nestRow(b, st.eggs) + '</span></div></div>';
}
// what a free space gives when it is the first free one of its row, as printed on the mat
var backs1 = '<i class="cardback"></i>', TRADEW = ['a card', 'a food', 'an egg'];
function gainWord(h, n) { return h === 0 ? 'food' : h === 1 ? (n === 1 ? 'egg' : 'eggs') : (n === 1 ? 'card' : 'cards'); }
function gainHTML(h, c) {
  var y = PP.spotGain(G, h, c), n = y.n, two = PP.mat2(G), alt = two && h === 1 ? backs1 + '/' : '', alt2 = two && h === 2 ? '/' + foodIcon('nectar') : '';
  return (y.renew ? '<span class="gt gre"><i>' + foodIcon('any') + '</i><b>' + (h ? 'new birds' : 'new dice') + '</b></span>' : '') + '<span class="gn"><b>' + n + '</b>' + actIcon(ACTS[h]) + '<em>' + gainWord(h, n) + '</em></span>' + (y.trades ? '<span class="gt' + (two ? ' tw' : '') + (y.trades > 1 ? ' dbl' : '') + '"><i>' + alt + [backs1, foodIcon('any'), eggIcon()][h] + alt2 + '</i><b>+1</b><em> for ' + (two ? ['a card', 'card or food', 'egg or nectar'] : TRADEW)[h] + (y.trades > 1 ? ', twice' : '') + '</em></span>' : '');
}

// ---------------- the skeleton is laid once; after that only what changed is drawn again
function layTable() {
  var m = $('#mat'); if (m.firstChild) return;
  var h = '<div class="mh"><button type="button" class="mhl" data-a="phead" aria-label="Birds you played this round"></button>' + PP.EGGCOST.map(function (n, c) { return '<span class="pr" data-c="' + c + '">' + (n ? '<b>' + n + '</b>' + eggIcon() + '<em>' + (n === 1 ? 'egg' : 'eggs') + '</em>' : '<em>free</em>') + '</span>'; }).join('') + '<span class="pr px"></span></div>';
  for (var r = 0; r < 3; r++) {
    h += '<div class="mr" data-h="' + r + '"><button type="button" class="mhd" data-a="row" data-h="' + r + '"></button><div class="mini" data-h="' + r + '"></div>';
    for (var c = 0; c < 6; c++) h += '<div class="cell' + (c === 5 ? ' last' : '') + '" data-h="' + r + '" data-c="' + c + '"></div>';
    h += '</div>';
  }
  m.innerHTML = h;
}
function rowArtInit() {   // the landscapes: each row shows its vector picture at once; afterwards, one row at a time after the title is painted, it is baked into a flat picture (nothing is drawn anew while things fly over them)
  var svg = HABN.map(function (n, r) { var u = 'data:image/svg+xml,' + encodeURIComponent(SCN.rowScene(r)); document.documentElement.style.setProperty('--row' + r, 'url("' + u + '")'); return u; });
  var setRow = function (r, x) { document.documentElement.style.setProperty('--row' + r, 'url("' + x + '")'); };
  var later = function (f) { if (window.requestIdleCallback) requestIdleCallback(f, { timeout: 1500 }); else setTimeout(f, 1500); };
  var flat = function (r, done) {
    var u = svg[r], im = new Image(), set = function (x) { setRow(r, x); done(); };
    im.onload = function () { try { var k = Math.max(1, 1700 / (im.naturalWidth || 1000)), c = document.createElement('canvas'); c.width = (im.naturalWidth || 1000) * k; c.height = (im.naturalHeight || 160) * k; c.getContext('2d').drawImage(im, 0, 0, c.width, c.height); c.toBlob(function (b) { set(b ? URL.createObjectURL(b) : u); }); } catch (e) { set(u); } };
    im.onerror = function () { set(u); }; im.src = u;
  };
  var r = 0, next = function () { if (r >= HABN.length) return; var k = r++; later(function () { flat(k, next); }); };
  requestAnimationFrame(function () { requestAnimationFrame(next); });   // two frames: the title is laid out and painted first
}
function cellEl(h, c) { return $('#mat .cell[data-h="' + h + '"][data-c="' + c + '"]'); }
function render() {
  if (!G) return;
  layTable();
  var s = S(), me = UI.view; syncDice(s.feeder);
  $('#rnd').textContent = UI.mode === 'first' ? FG.bar() : 'Round ' + Math.min(s.round + 1, G.rounds) + ' of ' + G.rounds + (UI.counting ? ' is over' : ': ') + (UI.counting ? '' : s.phase === 'over' ? 'the end' : UI.rvOn && !myTurn() ? G.pl[UI.rv].name + ' plays' : 'your turn');
  drawFeeder(s); drawShop(s); drawGarden(s); drawRivals(s); drawGoals(s); drawPad(s); drawMine(s, me); drawMat(s, me); drawHand(s, me); drawLine(); mapSheet(); humSheet(); drawTabs(s); lightUp(s);
  try { coachLook(); } catch (e) { }
}
function drawFeeder(s) {
  setH($('#fdr'), '<div class="roof" aria-hidden="true"></div><div class="tray5">' + [0, 1, 2, 3, 4].map(function (i) {
    var d = UI.dice[i]; return d ? '<button type="button" class="die" data-a="die" data-p="' + i + '" aria-label="' + foodName(d) + ' die">' + foodIcon(d) + '<small>' + (PP.dieFoods(d).length > 1 ? 'either' : d) + '</small></button>' : '<span class="die out" aria-label="taken"></span>';
  }).join('') + '</div><div class="sill"><b>Bird feeder</b></div>');
}
function drawShop(s) { setH($('#shop'), shopHTML(s)); }
function shopHTML(s) {
  var me = G.pl[UI.view];
  return s.tray.map(function (id, i) { return id ? birdHTML(id, 'data-a="tray" data-i="' + i + '"', starOn(me, id) ? 'star' : '') : '<div class="bird none" data-i="' + i + '"></div>'; }).join('') +
    '<button type="button" class="deck" data-a="deck" aria-label="Deck, ' + s.deckN + ' birds">' + artHTML('card-back') + '<span><b>Deck</b> ' + s.deckN + '</span></button>';
}
function foodPieces(food) { return PP.PURSE.filter(function (f) { return food[f]; }).map(function (f) { return '<span class="fq" data-f="' + f + '">' + foodIcon(f) + '<b>' + food[f] + '</b></span>'; }).join(''); }
function drawRivals(s) {
  var R = rivals(), el = $('#rvl'); if (UI.rv == null || R.indexOf(UI.rv) < 0) UI.rv = R[0]; if (UI.rv == null) { setH(el, ''); return; }
  var i = UI.rv, q = G.pl[i], p = s.pl[i], m = UI.mark[i] || {}, h = '<div class="rh' + (R.length > 4 ? ' many' : '') + '">' + R.map(function (k) {
    return '<button type="button" class="rp' + (k === i ? ' on' : '') + '" data-a="rvtab" data-s="' + k + '" aria-label="' + esc(G.pl[k].name) + ', ' + s.pl[k].score.total + ' points">' + portraitHTML(G.pl[k].face) + '<b>' + esc(G.pl[k].name) + '</b>' + (s.first === k ? firstToken() : '') + '<em>' + s.pl[k].score.total + '</em></button>'; }).join('') +
    '<span class="rs" data-seat="' + i + '"><span class="rf">' + (p.auto ? '' : foodPieces(p.food) || '<small>no food</small>') + '</span><span class="rc">' + (p.auto ? eggIcon() + '<b>' + p.auto.eggs + '</b>' : backs(p.hand.length)) + '</span><span class="rq">' + cube(i) + '<b>' + heapOf(s, i) + '</b></span></span></div>';
  if (p.auto && p.nec) h += '<div class="anec">Spent nectar ' + p.nec.map(function (n, k) { return actIcon(ACTS[k]) + '<b>' + n + '</b>'; }).join('') + '</div>';
  if (p.auto) h += '<div class="flock">' + p.auto.birds.map(function (id) { return '<div class="rb" data-a="oppb" data-id="' + id + '" role="button" tabindex="0" aria-label="' + esc(B[id].n) + '">' + artHTML('bird-' + id) + '<b>' + B[id].p + '</b></div>'; }).join('') + p.auto.down.map(function () { return '<div class="rb back">' + artHTML('card-back') + '</div>'; }).join('') + '</div>';
  else h += '<div class="rm">' + [0, 1, 2].map(function (r) {
    var here = UI.cube && UI.cube.seat === i && UI.cube.h === r ? UI.cube.c : null, n = p.spent[r] - (here != null && here >= 0 ? 1 : 0);
    return '<div class="rr" data-h="' + r + '"><i class="ri">' + actIcon(ACTS[r]) + '<span class="rn">' + (n > 0 ? cube(i) + (n > 1 ? '<b>' + n + '</b>' : '') : '') + (p.nec && p.nec[r] ? foodIcon('nectar') + '<b>' + p.nec[r] + '</b>' : '') + '</span>' + (p.hm && p.hm[r] ? '<span class="rmini" title="' + esc(B[p.hm[r]].n) + '">' + artHTML('bird-' + p.hm[r]) + '</span>' : '') + '</i>' + [0, 1, 2, 3, 4].map(function (c) {
      var x = p.board[r][c], cb = here === c ? cube(i, 'qstand') : '';
      if (x && x.fill) return '<div class="rb over" aria-hidden="true">' + cb + '</div>';
      return x ? '<div class="rb' + (x.w ? ' wide' : '') + (m[r + ':' + c] ? ' new' : '') + '" data-a="oppb" data-s="' + i + '" data-h="' + r + '" data-c="' + c + '" role="button" tabindex="0" aria-label="' + esc(B[x.id].n + ', ' + B[x.id].p + ' points, ' + x.eggs + ' eggs') + '">' + artHTML('bird-' + x.id) + '<b>' + B[x.id].p + '</b>' +
        (x.eggs ? '<em>' + eggIcon('', eggCol(x.id)) + x.eggs + '</em>' : '') + (x.cache + x.tuck ? '<u>+' + (x.cache + x.tuck) + '</u>' : '') + cb + '</div>' : '<div class="rb free" data-h="' + r + '" data-c="' + c + '">' + (c === p.board[r].length ? '<small>' + PP.spotGain(G, r, c).n + '</small>' : '') + cb + '</div>'; }).join('') + '</div>'; }).join('') + '</div>';
  setH(el, h + '<div class="rl"><span id="rvline" role="status" aria-live="polite">' + esc(UI.rvcap[i] || (p.auto ? 'Plays from a pile of action cards.' : esc(q.name) + ' collects birds too.')) + '</span>' + (UI.last && UI.last.seat === i && !UI.rvOn && G.phase === 'play' ? '<button type="button" class="btn sm" data-a="again">Show again</button>' : '') + (UI.rvOn && !UI.fast ? '<button type="button" class="btn sm" data-a="skiprv">Skip</button>' : '') + '</div>');
}
// the goal board: a line per round; the 1st and 2nd place hold a cube once counted, before that the faces of those who would stand there now
function crowd(l, cnt) { if (!l.length) return ''; var i = l.indexOf(UI.view) >= 0 ? UI.view : l[0]; return '<u class="' + (i === UI.view ? 'me' : '') + '">' + esc(whoIs(i)) + ' ' + cnt[i] + '</u>' + (l.length > 1 ? '<u>+' + (l.length - 1) + '</u>' : ''); }   // a full table: one name and how many more
function drawGoals(s) {
  document.body.classList.toggle('pair', !!s.map); if (s.map) { drawPairGoals(s); return; }
  var N = G.pl.length, blue = G.goalSide === 'blue', camp = UI.camp && UI.camp.goal ? campGoalLive(G, UI.camp) : null, th = ['1st', '2nd', '3rd'];
  setH($('#goals'), '<div class="gh"><b>Round ' + Math.min(s.round + 1, G.rounds) + ' of ' + G.rounds + '</b><span>Goals</span></div>' + (camp ? '<div class="gc' + (camp.met ? ' met' : '') + '"><b>Chapter goal</b><span>' + esc(camp.label) + ': ' + esc(camp.cur) + (camp.met ? ', met' : '') + '</span></div>' : '') +
    G.goals.map(function (gid, r) {
      var res = s.gres[r], now = r === s.round && s.phase !== 'over', cnt = res ? res.cnt : s.pl.map(function (p) { return p.gc[r]; }), pts = (G.grp ? PP.BIGPTS : PP.GOALPTS)[Math.min(r, 3)];
      var place = function (k) { return G.pl.map(function (p, i) { return i; }).filter(function (i) { return cnt[i] > 0 && cnt.filter(function (x, j) { return x > cnt[i] && (!G.grp || cnt.indexOf(x) === j); }).length === k; }); };
      return '<div class="gr' + (now ? ' now' : '') + (res ? ' done' : '') + '" data-r="' + r + '" data-gx="goalsd" role="button" tabindex="0"><i>' + (r + 1) + '</i><div class="gtx"><b>' + esc(PP.GOL[gid].n) + '</b><span>' + (PP.GOL[gid].test.t === 'none' ? 'no points, 1 more turn in later rounds' : blue ? 'each 1 point, up to 5' : 'most: ' + pts[0] + ' pts, 2nd: ' + pts[1] + ', tie: shared') + '</span></div>' +
        '<div class="gp">' + (blue ? G.pl.map(function (p, i) { return '<span class="pl"><small>' + esc(whoIs(i)) + '</small><b>' + Math.min(5, cnt[i]) + '</b></span>'; }).join('') : (N > 2 ? [0, 1, 2] : [0, 1]).map(function (k) {
          return '<span class="pl p' + k + '"><small>' + th[k] + '</small><small class="wp">+' + pts[k] + '</small><span class="pt">' + (N > 4 && !res ? crowd(place(k), cnt) : '') + place(k).filter(function () { return N < 5 || res; }).map(function (i) { return res ? cube(i) : '<u class="' + (i === UI.view ? 'me' : '') + '">' + esc(whoIs(i)) + ' ' + cnt[i] + '</u>'; }).join('') + '</span></span>'; }).join('')) + '</div></div>';
    }).join(''));
}
// the score pad: the six sources of points, one column for each player
var SRC6 = [['birds', 'Birds', 'the number on each bird'], ['eggs', 'Eggs', '1 point each'], ['goals', 'Round goals', 'counted after each round'], ['bonus', 'Bonus card', 'counts at the end'], ['cache', 'Stored food', '1 point each'], ['tuck', 'Tucked cards', '1 point each']];
function srcs() { return SRC6.concat(G && G.box && G.box.x2 ? [['nectar', 'Spent nectar', 'most in a row 5, second 2']] : [], G && G.pair ? [['map', 'Map group', '1 point for each token of the largest group']] : [], G && G.hb ? [['track', 'Hummingbirds, from \u221215', 'where the five tokens stand']] : []); }
function firstToken() { return '<span class="fst" title="Starts this round" aria-label="starts this round">' + cSVG(CK.p('M8 34 Q4 16 20 5 Q36 16 32 34Z', '#ffd34d') + CK.l('M20 14 V28 M15 18 L20 13', 3.6), 0) + '</span>'; }   // the first player's token: it goes to the left after each round
function drawPad(s) {
  var me = UI.view, o = [me].concat(rivals()), SRC6 = srcs();
  setH($('#pad'), '<table' + (o.length > 5 ? ' class="many"' : '') + '><tr class="ph"><th>Points</th>' + o.map(function (i) { return '<th class="' + (i === me ? 'me' : '') + '">' + esc(whoIs(i)) + '</th>'; }).join('') + '</tr>' + SRC6.map(function (r) { return '<tr data-k="' + r[0] + '"><td>' + (o.length > 5 ? r[1].replace(/^Round g|^Bonus c|^Stored f|^Tucked c|^Spent n/, function (x) { return { R: 'G', B: 'Bonus', S: x[1] === 'p' ? 'N' : 'Stored', T: 'Tucked' }[x[0]] + (x[0] === 'B' || x[0] === 'T' || x === 'Stored f' ? '|' : ''); }).replace(/\|.*/, '') : r[1]) + '</td>' + o.map(function (i) { return '<td>' + s.pl[i].score[r[0]] + '</td>'; }).join('') + '</tr>'; }).join('') +
    '<tr class="pt0"><td>Total</td>' + o.map(function (i) { return '<td data-s="' + i + '">' + s.pl[i].score.total + '</td>'; }).join('') + '</tr></table>' + bonusHTML());
}
function bonusHTML() {   // my bonus cards, face up at my edge
  var p = G.pl[UI.view];
  var open = p.extra || [], l = p.bonus.concat(open);
  return '<div class="bons n' + l.length + '">' + l.map(function (id, i) { var o = i >= p.bonus.length; var bc = PP.BON[id], sc = PP.bonusScore(p, id); return '<div class="bon' + (o ? ' open' : '') + '" data-gx="goalsd" role="button" tabindex="0"><small>' + (o ? 'Open bonus card, for everyone' : 'Bonus card, only you see it') + '</small><b>' + esc(bc.n) + '</b><span>' + esc(bc.txt) + '</span><span>' + bonusTiers(bc) + '</span><u>You have ' + sc.n + ': ' + pl(sc.pts, 'point') + '</u></div>'; }).join('') + '</div>';
}
function drawMine(s, me) {
  var p = s.pl[me], n = heapOf(s, me), pay = payNow(), eggs = p.score.eggs;
  setH($('#mine'), '<div class="mi me0">' + portraitHTML(G.pl[me].face) + '<b>' + esc(whoIs(me)) + '</b>' + (s.first === me ? firstToken() : '') + '<em data-a="mysc" role="button" tabindex="0">' + p.score.total + '</em></div>' +
    '<div class="mi heap" id="heap" data-a="heap" role="button" tabindex="0" aria-label="' + n + ' cubes, one for each turn left"><span class="hc">' + cubes(me, n) + '</span><span class="cnt"><b>' + n + '</b> ' + (n === 1 ? 'turn' : 'turns') + '<em> left</em></span></div>' +
    '<div class="mi foods' + (foodsNow().length > 5 ? ' six' : '') + '" id="foods">' + foodsNow().map(function (f) {   // every food has its own place, also when there is none
      var k = p.food[f] || 0, up = pay ? pay[f] || 0 : 0, h = ''; for (var i = 0; i < Math.min(k, 5); i++) h += '<i class="' + (i >= Math.min(k, 5) - up ? 'up' : '') + '">' + foodIcon(f) + '</i>';
      return '<button type="button" class="fp' + (k ? '' : ' no') + '" data-a="fd" data-f="' + f + '" aria-label="' + k + ' ' + f + '"><span>' + (h || '<i>' + foodIcon(f) + '</i>') + '</span><b>' + k + '</b><em>' + f + '</em></button>'; }).join('') + '</div>' +
    (p.trk && !isPhone() ? '<div class="mi" id="mytrk">' + trackHTML(p, me) + '</div>' : '') +
    '<div class="mi ebox" id="ebox" data-a="ebox" role="button" tabindex="0">' + EGGBOX + '<span class="cnt"><b>' + eggs + '</b> ' + (eggs === 1 ? 'egg' : 'eggs') + '<em> in my nests</em></span></div>' + bonusHTML());
}
var EGGBOX = cSVG(CK.p('M6 34 L10 22 H70 L74 34Z', '#d9c7ae') + ['#bfe8f7', '#ffe39c', '#ffc9d6'].map(function (c, i) { return '<path d="M' + (22 + i * 18) + ' 8 q8 0 8 14 h-16 q0 -14 8 -14Z" fill="' + c + '"/>'; }).join('') + CK.p('M4 32 H76 L72 48 H8Z', '#c9b192') + CK.l('M28 34 V46 M52 34 V46', 2.4), '0 0 80 52', 'box');
function drawMat(s, me) {
  var p = s.pl[me], pv = preview(), cb = UI.cube && UI.cube.seat === me ? UI.cube : null;
  setH($('#mat .mhl'), '<b>Play a bird</b><span class="us">' + cubes(me, p.spent[3]) + '</span>');
  for (var r = 0; r < 3; r++) {
    var row = p.board[r], n = row.length, use = pv && pv.k === 'row' && pv.h === r, ord = 0, stand = cb && cb.h === r ? cb.c : null, k = p.spent[r] - (stand != null && stand >= 0 ? 1 : 0);
    setH($('#mat .mhd[data-h="' + r + '"]'), actIcon(ACTS[r]) + '<b>' + cap1(HABN[r]) + '</b><span class="us">' + cubes(me, k) + (p.nec && p.nec[r] ? '<u class="nq" title="nectar spent in this row">' + foodIcon('nectar') + p.nec[r] + '</u>' : '') + '</span>');
    var order = {}; if (use) for (var c0 = n - 1; c0 >= 0; c0--) if (!row[c0].fill && PP.power(row[c0].id).col === 'brown') order[c0] = ++ord;
    for (var c = 0; c < 6; c++) {
      var cel = cellEl(r, c), x = row[c], w = stand === c ? cube(me, 'qstand') : use && c === n ? cube(me, 'pale') : '';
      cel.classList.toggle('under', !!(x && x.fill));
      if (x && x.fill) setH(cel, w);   // the bird on its left lies over this space too
      else if (x && pv && pv.k === 'card' && pv.over === c && pv.h === r) setH(cel, '<div class="palebird">' + lodger({ id: pv.id, eggs: 0, cache: 0, tuck: x.tuck + 1 }, 'data-a="bird" data-h="' + r + '" data-c="' + c + '"') + '</div>');
      else if (x) setH(cel, lodger(x, 'data-a="bird" data-h="' + r + '" data-c="' + c + '"', (UI.sel && UI.sel.eggs || []).some(function (e) { return e[0] === r && e[1] === c; }) ? 'pays' : '', (order[c] ? '<em class="od">' + order[c] + '</em>' : '') + w));
      else if (c < 5 && pv && pv.k === 'card' && pv.over == null && pv.h === r && c === n) setH(cel, '<div class="palebird">' + lodger({ id: pv.id, eggs: 0, cache: 0, tuck: 0 }, 'data-a="slot" data-h="' + r + '" data-c="' + c + '"') + '</div>');
      else setH(cel, '<div class="sp' + (c === n ? ' first' : '') + '" data-a="slot" data-h="' + r + '" data-c="' + c + '">' + gainHTML(r, c) + (p.gift && p.gift[r] === c ? '<span class="gegg" title="This egg pays for the bird you play here">' + eggIcon() + '</span>' : '') + w + '</div>');
    }
  }
}
function drawHand(s, me) {
  var p = s.pl[me], el = $('#hand'), ids = handOrder(me, p.hand), mine = myTurn(), Q = G.q, hide = UI.passing || (G.phase === 'setup');
  var tuck = mine && Q && /^(pwTuck|toss|bonus)$/.test(Q.h) && (Q.h !== 'bonus' || Q.d.kind === 'card' || Q.d.also);
  var xh = mine && Q && Q.h === 'x' ? Q.d.opts.filter(function (o) { return o.id && o.i != null; }).map(function (o) { return o.id; }) : [];
  var at = el.scrollLeft;
  el.classList.toggle('ch', !!(isPhone() && matchMedia('(orientation:portrait)').matches && ids.length > 2 && (xh.length || tuck && !gate(Q)))); el.classList.toggle('few', ids.length < 4);   // phone: a card to choose from my hand, then all of it lies in view, nothing slides
  el.style.setProperty('--n', Math.max(ids.length, 1));
  setH(el, hide ? '' : ids.length ? ids.map(function (id) {
    var sel = UI.sel && UI.sel.id === id, can = mine && (!Q || Q.h === 'play2') && (!UI.sel || sel) && canPlay(id);   // something chosen: the other cards rest
    return birdHTML(id, 'data-a="hand" data-id="' + id + '"', (sel ? 'sel ' : '') + (can ? 'can ' : '') + (tuck || xh.indexOf(id) >= 0 ? 'can ' : '') + (starOn(G.pl[me], id) ? 'star' : ''), missHTML(p, id), missOf(p, id));
  }).join('') : '<span class="empty">No birds in hand. The wetland row draws new ones.</span>');
  el.scrollLeft = at;
}
// the food this bird still lacks, on its card beside the price (never over its picture)
function lacks(p, b) {
  var f = PP.purse(p), out = [];
  b.c.slice().sort(function (x, y) { return (x === '*' ? 9 : x.split('|').length) - (y === '*' ? 9 : y.split('|').length); }).forEach(function (c) { var ok = (c === '*' ? PP.PURSE : c.split('|').concat(['nectar'])).filter(function (k) { return f[k] > 0; })[0]; if (ok) f[ok]--; else out.push(c); });
  return out;
}
function missOf(p, id) { return PP.payOptions(PP.purse(p), B[id].c).length ? [] : lacks(p, B[id]); }
function missHTML(p, id) { var l = missOf(p, id); return l.length ? '<span class="ms">needs ' + l.map(function (c) { return c === '*' ? foodIcon('any') : c.split('|').map(function (f) { return foodIcon(f); }).join('/'); }).join('') + '</span>' : ''; }

// ---------------- phone: feeder, birds, rival, goals and points share one place over my mat; what is needed now comes up by itself
var TABS = [['fdr', 'Feeder'], ['shop', 'Birds'], ['garden', 'Garden'], ['rvl', ''], ['goals', 'Goals'], ['pad', 'Points']];
function tabNow() {
  if (UI.need) return UI.need; if (UI.rvOn && !myTurn()) return 'rvl';   // a rival's power may ask me something in the middle of the rival's turn
  if (myTurn() && G.q) { if (G.q.h === 'hum' || G.q.h === 'step') return 'garden'; if (G.q.h === 'die' || G.q.h === 'pwGain') return 'fdr'; if (G.q.h === 'renew') return G.q.d.h ? 'shop' : 'fdr'; if (G.q.h === 'x') { if (G.q.d.opts.some(function (o) { return o.id && o.y != null; }) || G.q.d.want === 'tray') return 'shop'; if (G.q.d.opts.some(function (o) { return o.d != null; })) return 'fdr'; } }
  var pv = preview(); if (pv && pv.k === 'row' && pv.h !== 1) return pv.h === 0 ? 'fdr' : 'shop';
  return UI.tab || 'fdr';
}
function drawTabs(s) {
  var t = tabNow(), me = UI.view;
  document.body.dataset.tab = t;
  setH($('#tabs'), TABS.map(function (x) {
    var lab = x[0] === 'rvl' ? (UI.rv == null ? '' : esc(G.pl[UI.rv].name) + ' <b>' + s.pl[UI.rv].score.total + '</b>') : x[0] === 'garden' && !s.gar ? '' : x[0] === 'pad' ? 'You <b>' + s.pl[me].score.total + '</b>' : x[1];
    return lab ? '<button type="button" data-a="tab" data-t="' + x[0] + '" aria-pressed="' + (x[0] === t) + '">' + lab + '</button>' : ''; }).join(''));
}
