/* The full race on the table: garage, race conditions, reactions in any order, sponsors, season. Rules: engine.js "THE FULL RULES". Drawn with the same parts as the basic race.
   Hooks: startGame -> fullIntro; driveResolve -> fullAsk; playEvents / showCards -> fullEvent; buildMap -> fullMap. */
function short(x) { return UPG[x.slice(2)].txt; }
function valOf(x) { var u = UPG[upgId(x)]; return u.vals ? u.vals[0] + (u.vals.length > 2 ? '-' : '/') + u.sp : (u.sp || !u.plus ? u.sp : '') + '+'.repeat(u.plus || 0); }   /* what stands in the circle of a garage card */
function rowCard(id, attr) { var u = UPG[id]; return '<button class="upc" ' + (attr || '') + '>' + card(u.hot ? 'H' : 'u:' + id) + '<span><b>' + esc(u.name) + (u.adv ? ' <i class="adv">advanced</i>' : '') + '</b><br>' + esc(u.txt) + '</span></button>'; }

/* the added boxes: UI.set.exp = the numbers of those in use, for every kind of race */
var BOXES = { 1: ['Rain', 'water, deep cooling'], 2: ['Tunnels', 'dark road, draft'], 3: ['Gravel', 'stones, slipstream again'], 4: ['Rivals', 'automated, with tricks'] };
function boxOn(b) { return !b || (UI.set.exp || []).indexOf(b) >= 0; }
function maxCars() { return 6 + carBoxes(UI.set.exp || []).length; }
function boxHtml() { var a = UI.set.exp || [], n = a.length; return '<p class="xline"><b>' + (n ? plural(n, 'extra') + ' switched on: ' + andList(a.map(function (b) { return BOXES[b][0]; })) + '.' : 'The base box only.') + '</b>' + (n ? '<br>Water, tunnels and gravel are on the circuits of those boxes: pick one below.' + (boxOn(4) ? ' Automated rivals: full race, Who are they.' : '') : '') + '</p><div class="seg"><button data-boxes="0"' + (n ? '' : ' class="on"') + ' aria-pressed="' + !n + '">Base box only</button><button data-boxes="1"' + (n === 4 ? ' class="on"' : '') + ' aria-pressed="' + (n === 4) + '">All extras</button></div>' + '<div class="lbl">Added boxes: three with circuits, a car, cards and a season, one with 11 automated rivals</div><div class="seg">' + Object.keys(BOXES).map(function (b) { var on = boxOn(+b); return '<button data-box="' + b + '"' + (on ? ' class="on"' : '') + ' aria-pressed="' + on + '">' + BOXES[b][0] + '<small>' + BOXES[b][1] + '</small></button>'; }).join('') + '</div>'; }
function pileLine() { var f = UI.set.f; return carBoxes(UI.set.exp).length && (f.garage === 'regular' || f.garage === 'deal') ? '<p>The garage cards of the boxes lie in the piles Advanced and All, below.</p>' : ''; }   /* the book mixes them into the advanced pile only */
function wireBoxes(again) { document.querySelectorAll('[data-boxes]').forEach(function (e) { e.onclick = function () { UI.set.exp = +e.dataset.boxes ? [1, 2, 3, 4] : []; boxFix(); setSave(); again(); }; }); document.querySelectorAll('[data-box]').forEach(function (e) { e.onclick = function () { var b = +e.dataset.box, a = UI.set.exp || []; UI.set.exp = (boxOn(b) ? a.filter(function (x) { return x !== b; }) : a.concat(b)).sort(); boxFix(); setSave(); again(); }; }); }
function boxFix() {   /* a box is off: nothing of it may stay chosen */
  var s = UI.set; s.exp = (Array.isArray(s.exp) ? s.exp : []).filter(function (b, i, a) { return BOXES[b] && a.indexOf(b) === i; }); [s, s.f].forEach(function (q) { var d = TRACKDEFS[q.track]; if (!d || !d.full || (d.exp && !boxOn(d.exp))) { q.track = 'canyon'; q.laps = 0; } }); if (+s.sea > 3 && !boxOn(s.sea - 3)) s.sea = 1; if (!RIVAL_LEVELS[s.f.rlvl]) s.f.rlvl = 2; s.f.arch = !!s.f.arch;
}
function boxLine(s, full) {   /* only what of the added boxes is in THIS race */
  var d = TRACKDEFS[s.track], h = d.exp ? ', ' + BOXES[d.exp][0] + ' box' : ''; return h + (full && s.aut && boxOn(4) ? ', automated rivals' : '');
}
function roadHtml() {   /* what this circuit has that others do not */
  var d = TRACKDEFS[G.track], h = ''; if (d.flood) h += '<li><b>Water.</b> Start your turn on it: every gear down costs 1 heat more.</li>'; if (d.tunnel) h += '<li><b>Tunnels.</b> Inside, no card leaves your hand for the discard.</li>';
  if (d.gravel) h += '<li><b>Gravel.</b> End your turn on it: 1 heat, if you have one. Often only the outside lane has it.</li>'; if (d.chic) h += '<li><b>Blue signs.</b> Two lines close together. Pay for each. They share one road sign.</li>';
  if (d.eng || d.x) h += '<li><b>Your car.</b> ' + (d.eng || ENGINE0) + ' heat and ' + (d.x || 3) + ' stress on this circuit.</li>'; return h;
}
function lot(ids, at) { return '<div class="lot">' + ids.map(function (u) { return rowCard(u, at ? at + '="' + u + '"' : 'disabled'); }).join('') + '</div>'; }

/* ---------- before the race: the event, the conditions, the garage ---------- */
function condHtml() {
  var h = '', e = G.event && EVENTS.filter(function (x) { return x.id === G.event; })[0], w = G.weather && WEATHERS[G.weather], tk = T(G);
  if (e) h += '<li><b>' + esc(e.name) + '.</b> ' + esc(e.txt) + '</li>';
  h += roadHtml(); if (G.press.length) h += '<li><b>Press at corner ' + G.press.map(function (p) { return cornerName(tk.list.map(function (q) { return q.idx; }).indexOf(p)); }).join(' and ') + '.</b> ' + (e && e.fx.pressslow ? 'Cross it slower than its limit: you get a sponsor card.' : 'Cross it by slipstream, or 2 or more above its limit, without a spin: you get ' + (e && e.fx.press2 ? '2 sponsor cards.' : 'a sponsor card.')) + '</li>';
  if (w) h += '<li><b>' + esc(w.name) + '.</b> ' + esc(w.txt) + (G.roads && Object.keys(G.roads).some(function (k) { return G.roads[k] === 'sky'; }) ? ' In a Weather Zone: ' + zoneTxt() : '') + '</li>';
  if (G.roads) h += tk.list.map(function (q, k) { var r = ROADS[G.roads[q.idx]], ch = (TRACKDEFS[G.track].chic || []).filter(function (z) { return z[0] === k || z[1] === k; })[0]; if (!r || (ch && ch[1] === k && !r.sector)) return ''; var nm = ch && !r.sector ? cornerName(ch[0]) + ' and ' + cornerName(ch[1]) : cornerName(k); return '<li><b>' + (r.sector ? 'After corner ' : nm.length > 1 ? 'Corners ' : 'Corner ') + nm + (r.lim ? '' : ' (limit ' + climit(G, q.limit) + ')') + ': ' + esc(r.name) + '.</b> ' + (r.lim ? 'Limit ' + (climit(G, q.limit) + r.lim) + ' instead of ' + climit(G, q.limit) + '.' : esc(r.txt)) + '</li>'; }).join('');
  if (G.leg) h += '<li><b>Automated rivals.</b> One card a round moves them all. Past the yellow line they take the corner: its limit plus 0 to 3. Before the line they drive up to it. They never pay heat' + (G.leg.lvl > 1 ? '.' : ' and never slipstream.') + '</li>' + (G.leg.lvl ? '<li><b>The last ' + (G.cars.length >= 5 ? 'two cars' : 'car') + '.</b> An automated rival there drives 1 further.</li>' : '') + (G.leg.lvl > 1 ? '<li><b>Tricks, level ' + G.leg.lvl + '.</b> A second card shows one trick a round. A rival with a star on its colour uses it. If it cannot, it drives 1 further.' + (G.leg.arch.length ? ' Arch-rivals: <b>' + andList(G.leg.arch.map(nameOf)) + '</b>. They also use the trick on the right side of the card.' : '') + '</li>' : '');
  return '<ul class="cond">' + h + '</ul>';
}
function condBrief() {   /* beside the garage: one line, and all of it when touched. The signs explain themselves on the road */
  var w = G.weather && WEATHERS[G.weather], at = G.roads ? T(G).list.map(function (q, k) { return G.roads[q.idx] ? cornerName(k) : ''; }).filter(Boolean) : [];
  var t = [w ? esc(w.name) : '', at.length ? plural(at.length, 'road sign') : ''].filter(Boolean).join(', ');
  return '<details class="more"><summary>This race' + (t ? ': ' + t : '') + '</summary>' + condHtml() + '</details>';
}
function zoneTxt() { return Object.keys(WEATHERS[G.weather].zone).map(function (z) { return ZONETXT[z]; }).join(' '); }
function raceInfo() {
  var me = G.cars[UI.seat]; sheet('<h2>This race</h2>' + condHtml() + (me.upg.length ? '<h3>Your garage cards</h3>' + lot(me.upg) : '') + '<div class="col"><button class="btn" id="wordB">What the cards say</button></div>'); $('#wordB').onclick = function () { words(raceInfo); };
}
function wordsHtml() { return '<ul>' + SYMBOLS.filter(function (y) { return !y[5] || (G.exp || []).indexOf(y[5]) >= 0; }).map(function (y) { var u = y[5] && window.gxExp && gxExp('icon-' + y[0]); return '<li>' + (u ? '<img alt="" src="' + u + '" style="width:1.6em;height:1.6em;object-fit:contain;vertical-align:middle;margin-right:.3em">' : '') + '<b>' + esc(y[4].replace('#', 'n').replace('(s)', 's').replace(/\.$/, '')) + '</b>: ' + esc(y[2].replace(/#/g, 'n').replace('(s)', 's')) + (y[3] ? ' <i>Must be done.</i>' : '') + '</li>'; }).join('') + '</ul>'; }
function words(back) { sheet('<h2>What the cards say</h2>' + wordsHtml() + '<div class="col"><button class="btn go" id="bkB">Back</button></div>', true); $('#bkB').onclick = back; }
function fullIntro(done) {   /* season: the event first; then the garage; then go */
  var ch = UI.season, go = function () { G.drafting ? garageSheet(done) : done(); };
  if (!ch) return go();
  sheet('<h2>Race ' + (ch.race + 1) + ' of ' + ch.events.length + ': ' + esc(T(G).name) + '</h2>' + condHtml() + (ch.race ? '<h3>Standings</h3>' + seasonRows(ch) : '') + '<div class="col"><button class="btn go" id="evB">To the garage</button></div>', true); $('#evB').onclick = go;
}
function tuneSheet(done) {   /* event: more heat and stress, or less */
  var c = G.cars[G.tune[0]]; sheet('<h2>' + (G.hot ? esc(c.name) + ': ' : '') + 'Ask the mechanics</h2><p>How shall they tune your engine for this race?</p><div class="col"><button class="btn" data-tune="1">1 heat and 1 stress more</button><button class="btn" data-tune="0">1 heat and 1 stress less</button></div>', true);
  document.querySelectorAll('[data-tune]').forEach(function (b) { b.onclick = function () { sfx('go'); tuneSet(G, c.i, b.dataset.tune === '1'); G.drafting ? tuneSheet(done) : done(); }; });
}
function garageSheet(done, note) {
  if (G.garage.wait) return tuneSheet(done);
  var g = G.garage, c = G.cars[garageTurn(G)], who = G.hot ? esc(c.name) + ': ' : '', had = G.cars.map(function (q) { return q.upg.length; });
  var next = function (own) { var t = G.cars.filter(function (q) { return !q.human && !q.legend && q.upg.length > had[q.i]; }).map(function (q) { return nameOf(q.i) + ': ' + q.upg.slice(had[q.i]).map(function (u) { return UPG[u].name + ' ' + (UPG[u].hot ? '' : valOf('u:' + u)); }).join(', '); }).join('. '); if (G.drafting) garageSheet(done, t); else done(own); };
  if (g.swap) {
    var give = null, paint = function () {
      sheet('<h2>' + who + 'Swap a card?</h2><p>You start last, so you may change one of your cards for a leftover.</p>' + (note ? '<p class="took">' + esc(note) + '.</p>' : '') + '<h3>Your cards</h3><div class="lot">' + c.upg.map(function (u, k) { return rowCard(u, 'data-own="' + k + '"' + (give === k ? ' data-on="1"' : '')); }).join('') + '</div><h3>Leftovers</h3><div class="lot">' + g.market.map(function (u, k) { return rowCard(u, 'data-left="' + k + '"' + (give == null ? ' disabled' : '')); }).join('') + '</div><div class="col"><button class="btn go" id="keepB">Keep my cards</button></div>', true);
      document.querySelectorAll('[data-own]').forEach(function (b) { b.onclick = function () { give = +b.dataset.own; sfx('card'); paint(); }; }); document.querySelectorAll('[data-left]').forEach(function (b) { b.onclick = function () { sfx('go'); garageSwap(G, c.i, c.upg[give], g.market[+b.dataset.left]); next(); }; }); $('#keepB').onclick = function () { garageSwap(G, c.i, null); next(); };
    }; return paint();
  }
  sheet('<h2>' + who + 'Garage, pick ' + (g.round + 1) + ' of ' + g.rounds + '</h2><p>' + (g.round % 2 ? 'The front of the grid picks first.' : 'The back of the grid picks first.') + ' Your card goes into your deck.</p>' + (note ? '<p class="took">' + esc(note) + '.</p>' : '') + lot(g.market, 'data-u') +
    (c.upg.length ? '<h3>You have</h3><p>' + c.upg.map(function (u) { return esc(UPG[u].name) + ' (' + esc(UPG[u].txt) + ')'; }).join('<br>') + '</p>' : '') + condBrief() + '<div class="col"><button class="btn" id="wordB">What the cards say</button></div>', true);
  $('#wordB').onclick = function () { words(function () { garageSheet(done, note); }); };
  document.querySelectorAll('.upc[data-u]').forEach(function (b) { b.onclick = function () { sfx('card'); garagePick(G, c.i, b.dataset.u); next(); }; });
}

/* ---------- on the road: signs, zones, press, the rivals' lines ---------- */
function fullMap() {
  MAP.free = []; if (!G.full) return; var tk = T(G), under = '', signs = '', legs = TRACKDEFS[G.track].legs, L = tk.list;
  L.forEach(function (k, n) {
    var r = G.roads && ROADS[G.roads[k.idx]], p = signXY(tk, k), nx = L[(n + 1) % L.length].idx + (n + 1 === L.length ? tk.N : 0);
    if (G.leg) { var ln = k.idx - (legs ? legs[n] : LEGEND_LINE), a = atp(ln); under += '<path d="M0-46V46" stroke="#ffd35a" stroke-width="8" transform="translate(' + a.x + ' ' + a.y + ') scale(1 ' + K + ') rotate(' + a.a * 57.2958 + ')"/>'; for (var d = 0; d < 4; d++) { var q = sp(k.idx - 1 - d, .5); under += '<text x="' + q.x.toFixed(1) + '" y="' + (q.y + 9).toFixed(1) + '" text-anchor="middle" font-size="26" font-weight="700" fill="#ffd35a">' + d + '&#8963;'.repeat(aggrAt(G, k.idx - 1 - d)) + '</text>'; } }
    if (r) {
      var col = { high: '#23694a', low: '#b3271a', over: '#2a2140', slip: '#1f7f8c', boost: '#23694a', sky: '#5a4a92' }[r === ROADS.sky ? 'sky' : G.roads[k.idx]], t = { high: climit(G, k.limit) + '+1', low: climit(G, k.limit) + '-1', over: 'Oil', slip: 'Slip +1', boost: 'Free boost', sky: 'Weather' }[G.roads[k.idx]], x = p.x, y = p.y, w = 15 * t.length + 22;
      if (r.sector) { var g = tk.at((k.idx + (nx - k.idx) * .4) * tk.seg); x = g.x - Math.sin(g.a) * 92; y = (g.y + Math.cos(g.a) * 92) * K; [0, 1].forEach(function (s) { under += '<path d="' + pathD(k.idx + .1, nx - .6, s ? 2.1 : -1.1) + '" stroke="' + col + '" stroke-width="9" stroke-dasharray="26 16" opacity=".95"/>'; }); }
      MAP.free.push(r.sector ? [x - w / 2 - 6, y - 64, x + w / 2 + 6, y + 4] : [x - w - 32, y - 64, x - 20, y - 18]);   /* nobody stands in front of a sign */
      signs += '<g class="sign road" data-road="' + k.idx + '" data-x="' + x.toFixed(1) + '" data-y="' + y.toFixed(1) + '">' + (r.sector ? '<path d="M0 2V-26" stroke="#fff2d6" stroke-width="6"/>' : '') + '<rect x="' + (r.sector ? -w / 2 : -w - 26) + '" y="-60" width="' + w + '" height="36" rx="8" fill="' + col + '" stroke="#fffaf0" stroke-width="4"/><text x="' + (r.sector ? 0 : -w / 2 - 26) + '" y="-34" text-anchor="middle" font-size="25" font-weight="700" fill="#fffaf0">' + t + '</text></g>';
    }
    if (G.press.indexOf(k.idx) >= 0) signs += '<g class="sign road" data-road="press" data-x="' + p.x.toFixed(1) + '" data-y="' + p.y.toFixed(1) + '"><g transform="translate(32 -78)"><rect x="0" y="8" width="62" height="40" rx="7" fill="#2a2140" stroke="#ffd35a" stroke-width="5"/><rect x="18" y="-2" width="24" height="12" rx="3" fill="#2a2140" stroke="#ffd35a" stroke-width="5"/><circle cx="31" cy="28" r="12" fill="#bfe9ee" stroke="#fffaf0" stroke-width="4"/></g></g>';
  });
  $('#mTrail').insertAdjacentHTML('beforebegin', '<g fill="none">' + under + '</g>'); $('#mSigns').insertAdjacentHTML('beforeend', signs);
}
function roadSay(k) { if (k === 'press') return say('The press: cross by slipstream or 2 over the limit, get a sponsor card.'); var id = G.roads[k]; say(ROADS[id].name + ': ' + (id === 'sky' ? WEATHERS[G.weather] ? WEATHERS[G.weather].name + '. ' + zoneTxt() : ROADS[id].txt : ROADS[id].txt)); }

/* ---------- my questions: a row of buttons over the dashboard ---------- */
function strip(list, ends) {   /* one row of equal buttons beside the line. list: [{id, t, s (small), cls}]; ends: the ways to finish [{id, t, s}], the first one is #endB. Resolves with the id */
  UI.asking = true; var box = $('#react'); $('#game').classList.add('asks'); now('ask'); drawMat({ acts: '' }); drawHand();
  box.innerHTML = list.concat(ends || []).map(function (b) { return '<button class="btn ' + (b.cls || '') + '"' + (ends && b === ends[0] ? ' id="endB"' : '') + ' data-id="' + b.id + '"' + (b.off ? ' disabled' : '') + '>' + esc(b.t) + (b.s ? '<small>' + esc(b.s) + '</small>' : '') + '</button>'; }).join(''); box.hidden = false;
  signsClear();   /* the buttons are up: no sign may look out from behind them */
  return new Promise(function (res) { box.querySelectorAll('button').forEach(function (b) { b.onclick = function () { sfx('card'); box.innerHTML = ''; box.hidden = true; $('#game').classList.remove('asks'); now('drive'); ghost(null); setTags([]); drawMat({ acts: '' }); res(b.dataset.id); }; }); });
}
function draftCost(c, n) { var q = c.pl2, o = outcome(c, q.from, c.pos + n, q.speed, q.lim, c.eng - q.heat, ''); o.txt = o.spin ? 'you would spin!' : o.paid ? o.paid + ' heat in the corner' : 'no speed, no heat'; return o; }
function costAt(c, add) { var q = c.pl2, L = landing(G, c, c.pos + add), o = outcome(c, q.from, L, q.speed + add, q.lim, c.eng - q.heat, ''); o.txt = o.spin ? 'you would spin!' : o.paid ? o.paid + ' heat in the corner' : 'no heat'; return o; }
function due(k, c) {   /* the first game: boost and throwing cards away come one at a time, each in the turn where it is first needed. 'known', 'now' or '' (not yet). Everywhere else both are there from the start */
  if (!UI.stage || noAnim() || lsGet('rr_t_' + k)) return 'known'; if (UI.newAt && UI.newAt.G === G && UI.newAt.r === G.round) return '';
  if (k === 'boost') { var o = boostCost(c, 1); return UI.stage.n > 1 && !o.spin || UI.stage.n > 3 ? 'now' : ''; }
  return UI.stage.n > 1 && lsGet('rr_t_boost') && c.pos < total(G) && (unfit(c).length > 1 || UI.stage.n > 3 && unfit(c).length) ? 'now' : '';
}
function unfit(c) { var far = nextCorner(c.pos).d > 7, a = []; c.hand.forEach(function (x, j) { if ((far ? ['0', '1', '2'] : ['4', '5']).indexOf(x) >= 0) a.push(j); }); return a; }   /* cards that do not suit the road ahead: low ones before a straight, high ones before a corner */
function boostCost(c, pay) {   /* the worst of a boost: 4 more, after its own heat */
  var q = c.pl2, at = function (a) { return outcome(c, q.from, landing(G, c, c.pos + a), q.speed + a, q.lim, c.eng - q.heat - (pay ? 1 : 0), ''); }, o = at(4), sp = [1, 2, 3, 4].filter(function (a) { return at(a).spin; })[0]; o.txt = (pay ? '1 heat' : 'free') + ', +1 to +4 by luck' + (sp ? sp === 1 ? ': you spin' : '. +' + (sp === 4 ? '4' : sp + (sp === 3 ? ' or' : ' to') + ' +4') + ': you spin' : o.paid > costAt(c, 0).paid ? ': corner up to ' + o.paid + ' heat' : ''); return o;
}
function situation(c) {   /* what this turn has done so far and what it costs now. Only the facts, never advice */
  var q = c.pl2, o = costAt(c, 0), ks = o.ks, left = c.eng - q.heat, tail = left + ' heat in the engine.';
  var need = function (k) { var n = Math.max(0, q.speed - k.limit - q.lim); return n ? n + k.over : 0; };
  if (!ks.length) { var nc = nextCorner(c.pos); return (c.pos >= total(G) ? 'You are over the finish line.' : c.pos + nc.d > total(G) ? 'The finish line is ' + (total(G) - c.pos) + ' ahead. ' : 'Limit ' + (nc.limit + q.lim) + ' is ' + plural(nc.d, 'space') + ' ahead. ') + (c.pos >= total(G) ? '' : tail); }
  var tot = o.paid + (o.spin ? need(o.spin) : 0);
  return 'Limit ' + andList(ks.map(function (k) { return String(k.limit + q.lim); })) + ' at speed ' + q.speed + ': ' + (tot ? tot + ' heat to pay, you have ' + left + '.' : 'nothing to pay. ' + tail);
}
var VERB = { heat: 'pay for your cards', scrap: 'scrap', ice: 'deep cool', calm: 'drop stress', dig: 'salvage', boost: 'boost', draft: 'draft', adr: 'go 1 further', adrcool: 'take back 1 heat', gas: 'full gas' };
function choices(list, slip) {   /* the line begins with what I can do */
  var v = []; list.forEach(function (b) { var t = b.id === 'cool' ? b.t.toLowerCase() : b.id.slice(0, 3) === 'now' ? 'play a card' : VERB[b.id]; if (v.indexOf(t) < 0) v.push(t); });
  var t = v.join(', ') + (slip ? ',' : '') + (phone() ? ' or end your turn' : ' or finish') + (slip ? ' and slipstream. ' : '. '); return t.charAt(0).toUpperCase() + t.slice(1);
}
async function fullAsk() {
  var p = G.pend, c = G.cars[p.car], id, o;
  if (UI.fast) return slipChoice(G, false);
  if (p.t === 'disc') { var dn = due('swap', c); if (!dn) return discardChoice(G, c.i, []); id = await askDiscard(dn === 'now'); return discardChoice(G, c.i, id); }
  if (p.t === 'value') {
    say('Choose the speed of ' + UPG[p.id].name + '. The rest makes ' + p.speed + '.'); id = await strip(p.vals.map(function (v) { o = valCost(c, v); return { id: v, t: 'Speed ' + (p.speed + v), s: o.txt, cls: o.spin ? 'warnb' : '' }; }), null); return fullValue(G, +id);
  }
  if (p.t === 'slip') {   /* only asked when it is possible; every length is offered, also the ones that would spin */
    var far = p.opts[p.opts.length - 1], fo = outcome(c, p.from, far.L, p.speed, p.lim, c.eng, ''), so = costAt(c, 0);
    if (UI.stage && !lsGet('rr_t_slip')) { if (fo.spin || more > 2) return fullSlip(G, 0); once('slip'); }   /* the first game: the first one I am offered costs little, or the lesson teaches that it is bad */
    ghost({ i: c.i, from: p.L0, to: far.L }); setTags(fo.ks.length ? fo.tags : []); peek(p.L0, far.L); var ld = G.cars.filter(function (o) { return o.i !== c.i && !gone(G, o) && (o.pos === p.L0 || o.pos === p.L0 + 1); })[0], more = fo.paid - so.paid, n1 = far.L - p.L0;
    say('Go ' + (p.opts.length > 1 ? 'up to ' : '') + plural(n1, 'space') + ' further, or stay. You are ' + (ld ? (ld.pos === p.L0 ? 'beside ' : 'behind ') + nameOf(ld.i) : 'in a slipstream') + ': ' + (fo.spin ? 'you would spin.' : more > 0 ? 'it costs ' + more + ' heat more.' : 'it costs nothing.'), fo.spin || more > 0 && !phone() ? 'warn' : '', (ld ? (ld.pos === p.L0 ? 'Beside ' : 'Behind ') + nameOf(ld.i) + ': drive ' : 'Drive ') + (p.opts.length > 1 ? 'up to ' : '') + n1 + ' further, or stay.');
    id = await strip(p.opts.map(function (y) { var u = outcome(c, p.from, y.L, p.speed, p.lim, c.eng, ''); return { id: y.n, t: 'Slipstream ' + plural(y.L - p.L0, 'space'), s: u.spin ? 'you would spin' : u.paid > so.paid ? (u.paid - so.paid) + ' more heat' : so.paid ? 'no extra heat' : UI.stage ? 'free, adds no speed' : 'free', cls: u.spin ? 'warnb last' : u.paid > so.paid ? 'warnb' : '' }; }), [{ id: 'end', t: 'Stay', s: 'where you are' }]); return fullSlip(G, id === 'end' ? 0 : +id);
  }
  if (p.t === 'back') { say(p.cards.length > 1 ? 'Which cards come back to your hand?' : 'Take back ' + UPG[upgId(p.cards[0])].name + ', or discard it.'); var L = p.cards.map(function (x, k) { return { id: k, t: (p.cards.length > 1 ? 'Only ' : 'Take back ') + UPG[upgId(x)].name + ' ' + valOf(x) }; }); if (L.length > 1) L.unshift({ id: 'all', t: 'All of them' }); id = await strip(L, [{ id: 'end', t: 'Discard' }]); return fullBack(G, id === 'end' ? [] : id === 'all' ? p.cards : [p.cards[+id]]); }
  /* reactions, in any order. The button on the dashboard does what is still open (cool, pay, scrap, throw stress away) and drives on */
  var q = c.pl2, has = function (k) { return p.opts.filter(function (y) { return y.id === k; })[0]; }, list = [], o2, bd = has('boost') ? due('boost', c) : '', g0 = G;
  if (bd === 'now') { await showBoost(c); if (G !== g0) return []; }
  p.opts.forEach(function (y) {
    if (y.id === 'boost' && !bd) return;
    if (y.id === 'heat') list.push({ id: 'heat', t: 'Pay ' + y.n + ' heat', s: y.ok ? 'for your cards' : 'take heat back first', off: !y.ok });
    if (y.id === 'scrap') list.push({ id: 'scrap', t: 'Scrap ' + y.n, s: 'from your deck' });
    if (y.id === 'cool') list.push({ id: 'cool', t: 'Take back ' + y.n + ' heat', s: UI.stage ? 'free, from your hand' : 'from your hand' });
    if (y.id === 'calm') list.push({ id: 'calm', t: 'Drop ' + y.n + ' stress' });
    if (y.id === 'dig') list.push({ id: 'dig', t: 'Salvage ' + y.n, s: 'from your discard' });
    if (y.id === 'ice') list.push({ id: 'ice', t: 'Deep cool ' + y.n, s: 'from your discard' });
    if (y.id === 'draft') { o2 = draftCost(c, y.n); list.push({ id: 'draft', t: 'Draft ' + y.n, s: o2.txt, cls: o2.spin ? 'warnb' : '' }); }
    if (y.id === 'boost') { o2 = boostCost(c, y.n); list.push({ id: 'boost', t: 'Boost', s: o2.txt, cls: o2.spin ? 'warnb last' : o2.paid ? 'warnb' : '' }); }
    if (y.id === 'adr') { o2 = costAt(c, 1); list.push({ id: 'adr', t: '1 further', s: '+1 speed, ' + o2.txt, cls: o2.spin ? 'warnb last' : o2.paid > costAt(c, 0).paid ? 'warnb' : '' }); }
    if (y.id === 'adrcool') list.push({ id: 'adrcool', t: 'Take back 1 heat', s: 'last car' });
    if (y.id === 'gas') { o2 = costAt(c, y.n); list.push({ id: 'gas', t: 'Full gas: +' + y.n, s: o2.txt, cls: o2.spin ? 'warnb' : '' }); }
    if (y.id === 'now') { o2 = costAt(c, y.n); list.push({ id: 'now' + y.j, t: 'Play ' + UPG[upgId(y.card)].name + ' ' + y.n, s: o2.txt, cls: o2.spin ? 'warnb' : '' }); }
  });
  if (!list.length) return fullDo(G, 'end'); var price = costAt(c, 0), nc = nextCorner(c.pos); ghost(null); setTags(price.ks.length ? price.tags : phone() && nc && c.pos + nc.d <= total(G) ? [cornerTag(cornerAt((c.pos + nc.d) % T(G).N), 'Limit ' + (nc.limit + q.lim) + ', ' + plural(nc.d, 'space') + ' ahead', 'name')] : []);
  var seq = ['heat', 'scrap', 'cool', 'ice', 'calm', 'dig', 'boost', 'draft', 'adr', 'adrcool']; list.sort(function (x, y) { return (seq.indexOf(x.id) + 1 || 99) - (seq.indexOf(y.id) + 1 || 99); });
  say(choices(list, slipOpts(G, c).length) + situation(c), !phone() && (price.spin || price.paid) ? 'warn' : '');
  var swap = c.hand.some(function (x) { return x !== 'H' && x !== 'X'; }) && c.pos < total(G) && due('swap', c) === 'known';   /* keeping every card is said with Finish, not in a question of its own */
  id = await strip(list, [{ id: 'end', t: phone() ? 'End turn' : 'Finish', s: slipOpts(G, c).length ? 'then slipstream' : swap ? 'keep cards' : '' }].concat(swap ? [{ id: 'swap', t: 'Swap cards', s: phone() ? 'then end turn' : 'then finish' }] : []));
  if (id === 'end' || id === 'swap') { UI.keepAll = id === 'end' && swap; id = 'end'; }
  if (id === 'end') {   /* Done: the musts (heat, scrap of garage cards) first, then drive on. Cooling is never done here */
    var ev = [], r;
    while (G.pend && G.pend.t === 'react' && G.pend.car === c.i) { var nx = ['heat', 'scrap'].filter(function (k) { return G.pend.opts.some(function (y) { return y.id === k && y.ok; }); })[0]; r = fullDo(G, nx || 'end'); if (typeof r === 'string') break; ev = ev.concat(r); if (!nx) break; }
    return ev;
  }
  if (id === 'dig') { var pick = await digSheet(c, has('dig').n); return fullDo(G, 'dig', pick); }
  return id.slice(0, 3) === 'now' ? fullDo(G, 'now', +id.slice(3)) : fullDo(G, id);
}
function valCost(c, v) { var q = c.pl2, s = q.speed + v, o = outcome(c, q.from, landing(G, c, q.from + s), s, q.lim, c.eng - q.heat, ''); o.txt = o.spin ? 'you would spin!' : o.paid ? o.paid + ' heat' : 'no heat'; return o; }
function digSheet(c, n) {
  return new Promise(function (res) { var pick = []; (function paint() {
    sheet('<h2>Salvage up to ' + n + '</h2><p>Tap cards of your discard. They are shuffled into your deck.</p><div class="dig">' + c.disc.map(function (x, j) { return '<button data-j="' + j + '"' + (pick.indexOf(j) >= 0 ? ' data-on="1"' : '') + ' aria-label="' + esc(cardText(x)) + '">' + card(x) + '</button>'; }).join('') + '</div><div class="col"><button class="btn go" id="digB">' + (pick.length ? 'Salvage ' + pick.length : 'Take none') + '</button></div>', true);
    document.querySelectorAll('.dig button').forEach(function (b) { b.onclick = function () { var j = +b.dataset.j, k = pick.indexOf(j); if (k >= 0) pick.splice(k, 1); else { if (pick.length >= n) pick.shift(); pick.push(j); } sfx('card'); paint(); }; }); $('#digB').onclick = function () { closeModal(); res(pick); };
  })(); });
}

/* ---------- what the engine says, shown ---------- */
function addVal(v, e) { for (var k = 0; k < v.cards.length; k++) if (v.cards[k].x === 'u:' + e.id && !v.cards[k].set) { v.cards[k].v += e.v; v.cards[k].set = 1; break; } v.sp = e.speed; }
function abilSay(i, id) { return nameOf(i) + ': ' + ABILITIES[id][0] + '! ' + { throttle: 'It drives up to 20.', speed2: 'Speed 2 higher in the corner.', reckless: 'It may cross one more corner.', nimble: 'It is never blocked.', impede: 'It stands across the road.' }[id]; }
var RIVAL_HOW = 'Card L moves all automated rivals. Past the yellow line they take the corner: its limit plus 0 to 3. Before it they drive up to the line.';
function stepSay(i, why) { return nameOf(i) + (why === 'last' ? ' is at the back: 1 further.' : ' has a star but cannot use the trick: 1 further.'); }
function abilityFace(k, arch) {   /* the open ability card: left the trick for stars, right the one for arch-rivals */
  var a = abilityCard(k); return '<div class="abcard">' + [['\u2605 Star', a[0]], ['Arch-rival', a[1]]].slice(0, arch ? 2 : 1).map(function (x) { return '<div><small>' + x[0] + '</small><b>' + ABILITIES[x[1]][0] + '</b><p>' + ABILITIES[x[1]][1] + '</p></div>'; }).join('') + '</div>';
}
function rivalCardHtml(c) {   /* the open cards of the round, read for one rival */
  var g = G.leg; if (!g || g.card == null) return ''; var r = rivalOn(G, c.col), arch = g.lvl > 1 && g.arch.indexOf(c.i) >= 0;
  return '<h3>' + (g.round === G.round ? 'This round' : 'Last round') + '</h3><div class="rvnum"><span>Corner<b>' + r.c + '</b></span><span>Top speed<b>' + r.top + '</b></span>' + (r.star ? '<span class="star">Star<b>\u2605</b></span>' : '') + (arch ? '<span class="star">Arch-rival<b>2</b></span>' : '') + '</div>' + (g.lvl > 1 && g.ab != null ? abilityFace(g.ab, g.arch.length) : '');
}
function quietFull(v, e) {   /* a rival's extra steps, put on his cards at once */
  if (e.t === 'value') addVal(v, e); else if (e.t === 'gas') { v.cards.push({ x: 'L', v: e.add }); v.sp = e.speed; } else if (e.t === 'now') { e.cards.forEach(function (x) { v.cards.push({ x: x.card, v: x.v }); }); v.sp = e.speed; }
}
async function fullEvent(e, i, v, me, s) {
  var c = G.cars[i], out = function (x) { var j = v.hand ? v.hand.indexOf(x) : -1; if (j >= 0) v.hand.splice(j, 1); };
  if (e.t === 'value') { addVal(v, e); refresh(i); say(s('choose', 'chooses') + ' ' + e.v + ': speed ' + e.speed + '.'); await wait(500); }
  else if (e.t === 'payheat') { say(s('pay', 'pays') + ' ' + e.n + ' heat for the cards.'); await payHeat(i, e.n); await wait(300); }
  else if (e.t === 'scrap') { v.deck = Math.max(0, v.deck - e.cards.length); v.disc += e.cards.length; v.top = e.cards[e.cards.length - 1] || v.top; refresh(i); say(s('scrap', 'scraps') + ' ' + plural(e.cards.length, 'card') + ' from the deck.'); await wait(600); }
  else if (e.t === 'calm') { for (var k = 0; k < e.n; k++) out('X'); v.disc += e.n; refresh(i); say(s('drop', 'drops') + ' ' + e.n + ' stress.', me ? 'good' : ''); await wait(600); }
  else if (e.t === 'dig') { v.disc = Math.max(0, v.disc - e.cards.length); v.deck += e.cards.length; refresh(i); say(s('salvage', 'salvages') + ' ' + plural(e.cards.length, 'card') + '.'); await wait(600); }
  else if (e.t === 'gas') { v.cards.push({ x: 'L', v: e.add }); v.sp = e.speed; refresh(i); sfx('boost'); say('Full gas: +' + e.add + '.'); await wait(500); }
  else if (e.t === 'now') { e.cards.forEach(function (x) { out(x.card); v.cards.push({ x: x.card, v: x.v }); }); v.sp = e.speed; sfx('card'); refresh(i); say(s('play', 'plays') + ' ' + UPG[upgId(e.cards[0].card)].name + ': speed ' + e.speed + '.'); await wait(500); }
  else if (e.t === 'sponsor') { sfx('cheer'); cheer(.8); if (me) { v.hand = c.hand.slice(); drawHand(); } say(s('get', 'gets') + ' ' + plural(e.n, 'sponsor card') + (e.why === 'press' ? ' from the press!' : '!'), 'good'); await wait(1300); }
  else if (e.t === 'ice') { say(s('deep-cool', 'deep-cools') + ' ' + e.n + ' heat from the discard.', me ? 'good' : ''); await iceHeat(i, e.n); await wait(me ? 600 : 300); }
  else if (e.t === 'gravel') { say(s('stand', 'stands') + ' on gravel: 1 heat.', me ? 'warn' : ''); await payHeat(i, 1); await wait(500); }
  else if (e.t === 'lapheat') { say('Lap done: ' + plural(e.n, 'heat card').replace('cards', 'cards') + ' leaves the race.', me ? 'warn' : ''); v.eng = Math.min(v.eng, c.eng); refresh(i); await wait(700); }
  else if (e.t === 'legcard') { var q = rivalOn(G, c.col), a = e.ab != null && abilityCard(e.ab); if (!G.toldLeg) { G.toldLeg = true; say(RIVAL_HOW); await wait(3500); } say('Rival card: ' + nameOf(i) + ' has corner number ' + q.c + ', top speed ' + q.top + '.' + (a ? ' Trick for a star: ' + ABILITIES[a[0]][0] + (G.leg.arch.length ? ', for arch-rivals: ' + ABILITIES[a[1]][0] : '') + '.' : '')); await wait(a ? 1300 : 700); }
  else if (e.t === 'abil') { sfx('card'); say(abilSay(i, e.id)); await wait(800); }
}

/* ---------- the season ---------- */
function seasonLoad() { try { var c = JSON.parse(lsGet('rr_champ') || 'null'); return c && c.full ? c : null; } catch (e) { return null; } }
function seasonSave(ch) { lsSet('rr_champ', ch ? JSON.stringify(ch) : ''); }
function seasonRows(ch) { return seasonTable(ch).map(function (r, k) { return '<div class="stand' + (r.human ? ' you' : '') + '"><b>' + (k + 1) + '</b>' + carIcon(r.col == null ? r.i : r.col) + '<span>' + esc(r.human && ch.humans === 1 ? 'You' : r.name) + '<small>' + (r.res.length ? 'places: ' + r.res.join(', ') : '') + (r.before ? ' (earlier seasons: ' + r.before + ')' : '') + '</small></span><b>' + r.pts + '</b></div>'; }).join(''); }
function seasonGo(ch) { ch.soft = 0; ch.legTop = 0; seasonSave(ch);   /* a season saved with easier rivals goes on as printed */ startGame({ season: ch, diff: ch.diff, legTop: ch.legTop, hum: ch.humans, opp: ch.rows.length - ch.humans }); }
function seasonSheet() {
  var old = seasonLoad(), f = UI.set.f, names = { 1: '3 races', 2: '3 races', 3: '4 races', 4: 'rain, 4 races', 5: 'tunnels, 4 races', 6: 'gravel, 4 races', own: 'four circuits, any order' }, s = UI.set.sea || 1;
  sheet('<h2>Season</h2><p>One new garage card before every race, sponsors, weather and a special event each time. Points: ' + CHAMP_PTS.join(', ') + '.</p>' + (old ? '<div class="col"><button class="btn go" id="seaOn">Go on: race ' + (old.race + 1) + ' of ' + old.events.length + '</button></div>' : '') + '<div class="lbl">New season</div><div class="seg">' + [1, 2, 3].concat(carBoxes(UI.set.exp).map(function (b) { return 3 + b; }), 'own').map(function (k) { return '<button data-sea="' + k + '"' + (String(s) === String(k) ? ' class="on"' : '') + '>' + (k === 'own' ? 'Mixed' : 'Season ' + k) + '<small>' + names[k] + '</small></button>'; }).join('') + '</div>' +
    '<ul class="cond">' + (s === 'own' ? (carBoxes(UI.set.exp).length ? '<li>Four circuits of all you have, each with one of its events.</li>' : '<li>Every circuit once, with one of its events.</li>') : EVENTS.filter(function (e) { return e.season === s; }).map(function (e) { return '<li><b>' + esc(TRACKDEFS[e.track].name) + ': ' + esc(e.name) + '.</b> ' + esc(e.txt) + '</li>'; }).join('')) + '</ul>' + boxHtml() + pileLine() + fullSegs(f, false) + '<div class="col"><button class="btn' + (old ? '' : ' go') + '" id="seaB">Start a new season</button></div>');
  document.querySelectorAll('[data-sea]').forEach(function (b) { b.onclick = function () { UI.set.sea = b.dataset.sea === 'own' ? 'own' : +b.dataset.sea; setSave(); seasonSheet(); }; }); wireSegs(f, seasonSheet); wireBoxes(seasonSheet);
  if (old) $('#seaOn').onclick = function () { seasonGo(old); };
  $('#seaB').onclick = function () { var ch = seasonNew({ season: s, n: f.aut ? f.hum : f.hum + f.opp, humans: f.hum, legends: f.aut ? f.opp : 0, set: f.garage === 'deal' ? 'regular' : f.garage, exp: UI.set.exp, rlvl: f.rlvl, arch: f.arch, soft: softOf(f) }); ch.diff = f.diff; ch.tour = !!f.tour; ch.legTop = legTop(f); if (f.hum === 1) ch.rows[0].name = 'You'; seasonGo(ch); };
}
function seasonResult() {
  var ch = UI.season; seasonAward(ch, G); var over = seasonOver(ch), t = seasonTable(ch), me = t[0].human; seasonSave(ch); sfx(G.cars[G.rank[0]].human ? 'win' : 'lose');
  sheet('<h2>' + (over ? (me ? (ch.humans > 1 ? esc(t[0].name) + ' is the champion' : 'You are the champion!') : esc(t[0].name) + ' is the champion') : 'After race ' + ch.race + ' of ' + ch.events.length) + '</h2>' + podium(over ? t.map(function (r) { return r.i; }) : G.rank) + '<p>' + whyLine() + '</p>' + seasonRows(ch) + '<div class="col"><button class="btn go" id="cNext">' + (over ? 'Next season' : 'Next race: ' + esc(TRACKDEFS[EVENTS.filter(function (e) { return e.id === ch.events[ch.race]; })[0].track].name)) + '</button><button class="btn" id="home">Leave</button></div>', true);
  if (over) seasonSave(null); $('#home').onclick = showTitle; $('#cNext').onclick = function () { over ? keepSheet(ch, nextSeason(ch)) : seasonGo(ch); };
}
function nextSeason(ch) { var a = [1, 2, 3].concat(carBoxes(ch.exp || []).map(function (b) { return 3 + b; })), k = a.indexOf(ch.season); return k < 0 || k === a.length - 1 ? 'own' : a[k + 1]; }
function keepSheet(ch, next, keep) {   /* one garage card goes with every driver into the next season */
  keep = keep || {}; var r = ch.rows.filter(function (q) { return q.human && keep[q.i] == null && q.upg.length; })[0]; if (!r) { var nx = seasonNext(ch, next, keep); nx.diff = ch.diff; nx.legTop = ch.legTop; nx.tour = ch.tour; return seasonGo(nx); }
  sheet('<h2>' + (ch.humans > 1 ? esc(r.name) + ': keep' : 'Keep') + ' one card</h2><p>It stays with you for the next season. The others go back.</p>' + lot(r.upg, 'data-u'), true); document.querySelectorAll('.upc[data-u]').forEach(function (b) { b.onclick = function () { keep[r.i] = b.dataset.u; sfx('card'); keepSheet(ch, next, keep); }; });
}

/* ---------- choosing a full race ---------- */
function legTop() { return 0; }   /* automated rivals drive their cards as printed; easier and harder are not in the game yet */
function softOf() { return 0; }
function setSave() { lsSet('rr_set4', JSON.stringify(UI.set)); }
function segHtml(s, lbl, key, items) { return '<div class="lbl">' + lbl + '</div><div class="seg">' + items.map(function (it) { return '<button data-k="' + key + '" data-v=\'' + JSON.stringify(it[0]) + '\'' + (s[key] === it[0] ? ' class="on" aria-pressed="true"' : ' aria-pressed="false"') + '>' + it[1] + (it[2] ? '<small>' + it[2] + '</small>' : '') + '</button>'; }).join('') + '</div>'; }
function nums(a) { return a.map(function (n) { return [n, String(n)]; }); }
function wireSegs(s, again) { document.querySelectorAll('.seg button[data-k]').forEach(function (b) { b.onclick = function () { s[b.dataset.k] = JSON.parse(b.dataset.v); setSave(); var y = $('.sheet').scrollTop; again(); $('.sheet').scrollTop = y; }; }); }
function whoSeg(f) { return segHtml(f, 'Who are they', 'aut', [[false, 'Drivers', 'cards and heat like you'], [true, 'Automated', 'quick, one card moves them all']]); }
function fullSegs(f, race) {
  var riv = f.aut && UI.set.exp.indexOf(4) >= 0, most = riv ? 12 - f.hum : f.aut ? Math.min(5, maxCars() - f.hum) : maxCars() - f.hum; f.opp = Math.max(1, Math.min(most, f.opp)); var n = [], cnt = function (s) { return garageCards(s, UI.set.exp).length + ' cards'; }; for (var k = 1; k <= most; k++) n.push(k);
  return segHtml(f, 'Garage cards', 'garage', [['regular', 'Regular', cnt('regular') + (carBoxes(UI.set.exp).length ? ', none of the added boxes' : '')], ['advanced', 'Advanced', cnt('advanced')], ['all', 'All', cnt('all')]].concat(race ? [['deal', 'Quick', '3 by chance, no picking']] : [])) + (race ? segHtml(f, 'Weather and road signs', 'cond', [[true, 'With'], [false, 'Without']]) : '') +
    segHtml(f, 'Rivals', 'opp', nums(n)) + (race ? '' : whoSeg(f)) + (riv ? segHtml(f, 'Level of the rivals', 'rlvl', [[1, '1', 'no tricks'], [2, '2', 'few tricks'], [3, '3', 'some'], [4, '4', 'more'], [5, '5', 'many'], [6, '6', 'most tricks']]) + (f.rlvl > 1 ? segHtml(f, 'Arch-rivals', 'arch', [[false, 'Without'], [true, 'With', 'two of them have a trick every round']]) : '') : '') + (f.aut ? '' : segHtml(f, 'Rivals drive', 'diff', [['easy', 'Easy'], ['normal', 'Normal'], ['hard', 'Hard']])) + segHtml(f, 'People at this screen', 'hum', nums([1, 2, 3])) + moreSegs(f, race);
}
function moreSegs(s, race) {   /* two rules of the book for people who know the game */
  if (s.tour == null) s.tour = false; if (s.less == null) s.less = 0;
  return segHtml(s, 'Gears', 'tour', [[false, 'Open', 'all sticks move together'], [true, 'Tournament', 'secret until the car reveals']]) + (race ? segHtml(s, 'Your heat, for experts', 'less', [[0, 'As printed'], [1, '1 less'], [2, '2 less']]) : '');
}
function fullRaceOpts() { var f = UI.set.f; return { full: true, track: f.track, laps: f.laps || undefined, n: f.aut ? f.hum : f.hum + f.opp, legends: f.aut ? f.opp : 0, legTop: legTop(f), rlvl: f.rlvl, arch: f.arch, soft: softOf(f), humans: f.hum, hum: f.hum, opp: f.opp, diff: f.diff, garage: f.garage, weather: f.cond, road: f.cond, exp: UI.set.exp, tour: f.tour, less: f.less }; }
function fullLine() { var f = UI.set.f; return esc(TRACKDEFS[f.track].name) + ', ' + plural(f.laps || TRACKDEFS[f.track].laps || 2, 'lap') + ', ' + plural(f.opp, 'rival') + boxLine(f, true); }
